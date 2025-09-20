const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/User");

// Middleware: only allow admins
const adminOnly = async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user || !user.isAdmin) return res.status(403).json({ msg: "Admin only" });
  next();
};

// Restrict or unrestrict a user
router.put("/restrict/:id", auth, adminOnly, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ msg: "User not found" });

  user.isRestricted = !user.isRestricted;
  await user.save();

  res.json({ msg: `User has been ${user.isRestricted ? "restricted" : "unrestricted"}` });
});

module.exports = router;
