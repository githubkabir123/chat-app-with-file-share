const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const BlockedUser = require("../models/BlockedUser");

router.post("/block/:blockedId", auth, async (req, res) => {
  const { blockedId } = req.params;
  const blocker = req.user.id;

  const exists = await BlockedUser.findOne({ blocker, blocked: blockedId });
  if (!exists) await new BlockedUser({ blocker, blocked: blockedId }).save();

  res.json({ msg: "User blocked" });
});

router.delete("/unblock/:blockedId", auth, async (req, res) => {
  const { blockedId } = req.params;
  const blocker = req.user.id;

  await BlockedUser.findOneAndDelete({ blocker, blocked: blockedId });
  res.json({ msg: "User unblocked" });
});

// Check if a user is blocked
// GET /api/block/status/:userId
router.get("/status/:userId", auth, async (req, res) => {
  const blocker = req.user.id; // current user
  console.log(blocker)
  const otherUser = req.params.userId;
  console.log(otherUser)

  let data = {
     blockedByMe: !!blockedByMe,
        blockedMe: !!blockedMe,
  }
    try {
      // Check if current user blocked the other user
    const blockedByMe = await BlockedUser.findOne({ blocker, blocked: otherUser });
    } catch (error) {
      
    }
    try {
    // Check if other user blocked current user
    const blockedMe = await BlockedUser.findOne({ blocker: otherUser, blocked: blocker });
    } catch (error) {

        console.error(err);
        res.status(500).json({ msg: "Server error" });
      
    }

    
  
});


module.exports = router;
