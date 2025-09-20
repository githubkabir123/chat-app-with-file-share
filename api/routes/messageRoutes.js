const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Message = require("../models/Message");
const User = require("../models/User");

// Get private chat history between current user and another user
router.get("/:otherUserId", auth, async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.id;

   const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId }
      ],
      deleted: { $ne: true }
    }).sort({ createdAt: 1 });

    const user = await User.findById(userId);
    if (user?.isRestricted) {
      return res.status(403).json({ msg: "You are restricted from viewing messages" });
    }
    res.json(messages.map(msg => ({
      _id: msg._id,
      sender: msg.sender,
      receiver: msg.receiver,
      text: msg.text,
      delivered: msg.delivered,
      attachments: msg.attachments || [],
      seen: msg.seen,
      edited: msg.edited || false,
      deleted: msg.deleted || false,
      createdAt: msg.createdAt,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Edit message
router.put("/edit/:id", auth, async (req, res) => {
  try {
    const { text } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) return res.status(404).json({ msg: "Message not found" });
    if (message.sender.toString() !== req.user.id)
      return res.status(403).json({ msg: "You can only edit your own messages" });

    message.text = text;
    message.edited = true;
    await message.save();

    res.json({ msg: "Message edited", message });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Soft delete message
router.delete("/:id", auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) return res.status(404).json({ msg: "Message not found" });
    if (message.sender.toString() !== req.user.id)
      return res.status(403).json({ msg: "You can only delete your own messages" });

    message.deleted = true;
    await message.save();

    res.json({ msg: "Message deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

router.get('/search/private', auth, async (req, res) => {
  const { query, userId } = req.query;

  if (!query) return res.status(400).json({ error: 'Search query is required.' });

  const messages = await Message.find({
    $text: { $search: query },
    $or: [
      { sender: req.user.id, receiver: userId },
      { sender: userId, receiver: req.user.id }
    ]
  }).sort({ createdAt: -1 });

  res.json({ messages });
});

// routes/messageRoutes.js
router.post("/:recipientId", auth, async (req, res) => {
  const { content } = req.body;
  const recipientId = req.params.recipientId;

  const message = new Message({
    sender: req.user.id,
    recipient: recipientId,
    text: content,
  });

  await message.save();
  res.json(message);
});


module.exports = router;
