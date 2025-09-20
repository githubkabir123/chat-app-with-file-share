const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


exports.register = async (req, res) => {
  
  try {
    console.log("req come")
    const { firstName, lastName, birthday, gender, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ msg: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const profileImage = req.file ? `/uploads/${req.file.filename}` : "";

    const newUser = new User({
      firstName,
      lastName,
      birthday,
      gender,
      email,
      password: hashed,
      profileImage
    });

    await newUser.save();
    res.json({ msg: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

exports.login = async (req, res) => {
  console.log("1");
  try {
    console.log("2");
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    console.log("3");
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });
    console.log("4");

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("4.5");
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });
    console.log("5");

    const payload = { user: { id: user._id, isAdmin: user.isAdmin } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token });
    console.log("6");
  } catch (err) {
    console.log("7");
    res.status(500).send("Server Error");
  }
  console.log("8");
};

