




app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = Users.find((obj) => obj.email == email);

  if (!user) {
    return res.status(401).json({
      message: "User is not registered",
    });
  }

  const match = await bcrypt.compare(password, user.password);

  if (match == false) {
    res.status(404).json({
      message: "Password is incorrect",
    });
  } else {
    const uuidToken = crypto.randomUUID();

    const token = jwt.sign(
      { email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    console.log("token", token);

    // user.token = token    //server storing the token created

    res.cookie("jwtToken", token, {
      httpOnly: true,
      //  secure: process.env.NODE_ENV === 'production', // Sends only over HTTPS in production
      //  sameSite: 'strict',
      maxAge: 60,
    });

    res.status(201).json({
      user: { name: user.name, email: user.email },
      message: "User successfully logged in",
      // token : token
    });
  }
});




import multer from "multer";
import path from "node:path";

const uploadDir = path.resolve("uploads");
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 2 * 1024 * 1024 },
});

app.use("/uploads", express.static(uploadDir));

app.post("/edit", upload.single("avatar"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Choose a profile photo." });
  }

  res.json({ avatarUrl: `/uploads/${req.file.filename}` });
});