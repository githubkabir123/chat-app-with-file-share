const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const User = require("../models/User");
const { updateProfile, getMyProfile } = require("../controllers/userController");


// Get current user's profile
router.get("/me", auth, getMyProfile);

// Update profile with or without image
router.put("/me", auth, upload.single("profileImage"), updateProfile);

// GET /api/users/all - get all users (protected)
router.get("/all", auth, async (req, res) => {
  try {
    // Optionally exclude sensitive info like password or tokens
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});


module.exports = router;
