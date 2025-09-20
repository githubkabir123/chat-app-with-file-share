const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Group = require("../models/Group");
const GroupMessage = require("../models/GroupMessage");

// Get messages of a group
router.get("/:groupId", auth, async (req, res) => {
  const group = await Group.findById(req.params.groupId);
  if (!group || !group.members.includes(req.user.id))
    return res.status(403).json({ msg: "Access denied" });

  const messages = await GroupMessage.find({ groupId: req.params.groupId }).sort({ createdAt: 1 });
  res.json(messages);
});


router.get('/search/group/:groupId', auth, async (req, res) => {
  const { groupId } = req.params;
  const { query } = req.query;

  if (!query) return res.status(400).json({ error: 'Search query is required.' });

  const messages = await GroupMessage.find({
    groupId,
    $text: { $search: query }
  }).sort({ createdAt: -1 });

  res.json({ messages });
});



module.exports = router;
