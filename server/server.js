import express from "express";
import flights from "./data/flights.js";
import { Users } from "./users.js";
import bcrypt from "bcrypt";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import multer from "multer";
import path from "node:path";
import mongoose from 'mongoose'
import User from './Model/User.js'

const app = express();
const PORT = process.env.PORT || 5000;
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

const URL = process.env.MONGO_URL
// console.log(URL)
await mongoose.connect(URL)
.then(()=>console.log("MongoDB connected"))
.catch(err=>console.log(err))


const uploadDir = path.resolve("uploads");
const upload = multer({
  dest: uploadDir,
  // limits: { fileSize: 2 * 1024 * 1024 },
});

app.use("/uploads", express.static(uploadDir));

app.post("/edit", upload.single("avatar"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Choose a profile photo." });
  }

  res.json({ avatarUrl: `/uploads/${req.file.filename}` });
});
// console.log(Users[0].password)

app.get("/api/flights", (req, res) => {
  console.log('api hit')
  
  let {origin,destination} = req.query

  req.query ? console.log(origin, destination) : console.log(`can't get query object`)

  res.json(flights);
});

// http://localhost:5000/api/flights?origin=Delhi&destination=Hyderabad

app.get("/api/flights/:id", (req, res) => {
  const flight = flights.find((flight) => flight.id === req.params.id);
  if (!flight) return res.status(404).json({ message: "Flight not found." });
  res.json(flight);
});

app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  // let user = Users.find((obj) => obj.email == email);
  let user = await User.findOne({email : email})
  if (user)
    return res.status(409).json({
      message:
        "Email already registered. Please use a different email or log in.",
    });

  let hashedPass = await bcrypt.hash(password, 10);

  Users.push({ name, email, password: hashedPass, hobbies: [] });
    User.create({name, email, password: hashedPass })
  return res
    .status(201)
    .json({ message: `User with name ${name} is successfully registered` });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({email : email});

  // console.log('login api hit', user)

  if (!user) {
    return res.status(401).json({
      message: "User is not registered",
    });
  }

  const passCheck = await bcrypt.compare(password, user.password);

  if (passCheck == false) {
    res.status(404).json({
      message: "Password is incorrect",
    });
  } else {
    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("jwt token from /login controller", token);

    res.cookie("jwtToken", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60,
    });

    res.status(201).json({
      user: user,
      message: "User successfully logged in",
    });
  }
});


app.get("/logout", (req, res) => {
  res.clearCookie("jwtToken");

  res.status(200).json({ message: "User successfully loggedout" });
});

app.get("/users", (req, res) => {
  res.send(Users);
});

async function verifyToken(req, res, next) {
  // const authorization = req.headers.authorization;

  // if (!authorization?.startsWith("Bearer ")) {
  //   return res.status(401).json({ message: "Token required" });
  // }

  // const token = authorization.slice(7); //sfdbgrefqwrfdwed

  const token = req.cookies.jwtToken;

  const payload = jwt.verify(token, process.env.JWT_SECRET);
  console.log("payload", payload);

  const foundUser = await User.findOne({email : payload.email });
  if (!token || !foundUser) {
    return res.status(401).json({ message: "Invalid token" });
  }
  req.user = foundUser;
  console.log(foundUser)
  next();
}

app.get("/profile", verifyToken, (req, res) => {
  res.json({
    message: "Access granted",
    user: {
      name: req.user.name,
      email: req.user.email,
      hobbies: req.user.hobbies,
    },
  });
});

// app.get("/mybookings", requireAuth ,(req,res)=>{})

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.listen(PORT, () =>
  console.log(`Flight API running on http://localhost:${PORT}`),
);
