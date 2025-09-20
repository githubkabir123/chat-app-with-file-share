const mongoose = require("mongoose");

// const messageSchema = new mongoose.Schema({
//   sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   text: String,
//   fileUrl: String,       // 🔗 URL to file or image
//   fileType: String,      // 📄 'image', 'pdf', etc.
//   delivered: { type: Boolean, default: false },
//   seen: { type: Boolean, default: false }
// }, { timestamps: true });


const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: String,
  attachments: [{
    fileUrl: String,
    fileType: String
  }],
  delivered: { type: Boolean, default: false },
  seen: { type: Boolean, default: false }
}, { timestamps: true });

// 🔍 Full-text index on message text
messageSchema.index({ text: 'text' });

module.exports = mongoose.model("Message", messageSchema);
