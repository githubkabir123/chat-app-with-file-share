const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Group = require("../models/Group");
const User = require("../models/User");

// Create group
router.post("/", auth, async (req, res) => {

const user = await User.findById(req.user.id);
if (user?.isRestricted) {
return res.status(403).json({ msg: "Restricted users cannot create groups" });
}

  const { name, description, members } = req.body;
  const group = new Group({
    name,
    description,
    admin: req.user.id,
    members: [req.user.id, ...members]
  });
  await group.save();
  res.json(group);
});

// Add member (admin only)
router.post("/:groupId/add", auth, async (req, res) => {
  const group = await Group.findById(req.params.groupId);
  if (!group || group.admin.toString() !== req.user.id)
    return res.status(403).json({ msg: "Only admin can add members" });

  group.members.push(...req.body.members);
  await group.save();
  res.json({ msg: "Members added", group });
});

// Remove member (admin only)
router.post("/:groupId/remove", auth, async (req, res) => {
  const group = await Group.findById(req.params.groupId);
  if (!group || group.admin.toString() !== req.user.id)
    return res.status(403).json({ msg: "Only admin can remove members" });

  group.members = group.members.filter(id => !req.body.members.includes(id.toString()));
  await group.save();
  res.json({ msg: "Members removed", group });
});

// Get my groups
router.get("/", auth, async (req, res) => {
  const groups = await Group.find({ members: req.user.id });
  res.json(groups);
});

module.exports = router;
