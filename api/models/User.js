const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  birthday: Date,
  gender: String,
  email: { type: String, unique: true },
  password: String,
  profileImage: String,
  isRestricted: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false },
  isRestricted: { type: Boolean, default: false },
  online: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
