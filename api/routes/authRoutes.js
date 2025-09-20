const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");


router.post("/register", upload.single("profileImage"), register);
router.post("/login", login);

router.get("/receiver", async(req,res)=>{
    const receiverId  = req.query.receiverId;
    
    if (!req.query.receiverId) {
      return res.status(401).json({ message: "Id not found" });
    }
    const receiver = await User.findById(receiverId).select("-password")
     if (!receiver) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(receiver);
});
router.get("/me", authMiddleware, async (req, res) => {
  
  try {
    
    if (!req.user.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const user = await User.findById(req.user.user.id).select("-password")
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
