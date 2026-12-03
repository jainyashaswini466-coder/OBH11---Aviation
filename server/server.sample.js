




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