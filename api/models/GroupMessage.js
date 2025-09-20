// models/GroupMessage.js 
const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
  text: { type: String },
  files: [{
    fileUrl: String,
    fileType: String // image, file, etc.
  }],
  createdAt: { type: Date, default: Date.now }
});

MessageSchema.index({ text: 'text' });


module.exports = mongoose.model("GroupMessage", MessageSchema);
