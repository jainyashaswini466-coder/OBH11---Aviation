import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../Model/User.js";

const router = Router();
const jwtSecret = process.env.JWT_SECRET;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
};

function publicUser(user) {
  return {
    name: user.name,
    email: user.email,
    hobbies: user.hobbies ?? [],
    avatarUrl: user.avatarUrl ?? ""
  };
}

router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Name, email, and password are required.",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    return res.status(201).json({
      message: `User with name ${user.name} is successfully registered`,
    });
  } catch (error) {
    if (error.code === 11000) {
      const message = error.keyPattern?.name
        ? "That name is already registered."
        : "That email is already registered.";

      return res.status(409).json({ message });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    throw error;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = jwt.sign({ email: user.email }, jwtSecret, {
    expiresIn: "1h",
  });

  res.cookie("jwtToken", token, {
    ...cookieOptions,
    maxAge: 60 * 60 * 1000,
  });

  return res.status(201).json({
    message: "User successfully logged in",
    user: publicUser(user),
  });
});
// jwt token creation

router.get("/logout", (req, res) => {
  res.clearCookie("jwtToken", cookieOptions);
  return res.json({ message: "User successfully logged out." });
});

export async function verifyToken(req, res, next) {
  const token = req.cookies.jwtToken;

  if (!token) {
    return res.status(401).json({ message: "Please log in." });
  }

  let payload;

  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    return res.status(401).json({ message: "Invalid or expired session." });
  }

  const user = await User.findOne({ email: payload.email });

  if (!user) {
    return res.status(401).json({ message: "Please log in again." });
  }

  req.user = user;
  return next();
}

router.get("/profile", verifyToken, (req, res) => {
  return res.json({
    message: "Access granted",
    user: publicUser(req.user),
  });
});

export default router;