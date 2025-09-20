// server.js (or index.js)
const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const mongoose = require("mongoose");
const PORT = process.env.PORT || 5100;


const Message = require("./models/Message");
const BlockedUser = require("./models/BlockedUser");
const Group = require("./models/Group");
const GroupMessage = require("./models/GroupMessage");
const User = require("./models/User");


const multer = require("multer");
const path = require("path");
const fs = require("fs");


dotenv.config();
connectDB();

const app = express();
const httpServer = http.createServer(app);

const { Server } = require("socket.io");

const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "https://your-frontend-domain.com"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Map to store online users: userId => socketId
let onlineUsers = new Map();

io.on("connection",(socket)=>{

  console.log("🔌 User connected: ", socket.id);
  const UserId = socket.handshake.query.userId;
  onlineUsers.set(UserId, socket.id);
  // console.log("onlineUsers :", onlineUsers)

   socket.on("register_user", (userId) => {
    onlineUsers.set(userId.userId, socket.id);
    console.log("onlineUsers :", onlineUsers)
  });

  socket.on("privet_massage",async(data)=>{

    try{
      const { text, receiverId, senderId ,attachments = [] } = data;
      if(!text || !receiverId || !senderId )  return socket.emit("err_privet_massage", "System fucked server shocked");

      // 1. Check if sender is restricted
        const senderUser = await User.findById(senderId);
        
        if (senderUser?.isRestricted) {
          console.log("blocked_error");
          return socket.emit("blocked_error", {
            msg: "You are restricted from messaging",
          });
        }

      // 2. Check if sender is blocked by receiver
        const isBlocked = await BlockedUser.findOne({
          blocker: receiverId,
          blocked: senderId,
        });

        if (isBlocked) {
          console.log("blocked_error");
          return socket.emit("blocked_error", {
            msg: "You are blocked by this user",
          });
        }

      // 3. Create new message with optional attachments
        
          const msg = new Message({
          sender: senderId,
          receiver: receiverId,
          text: text || "",
          attachments,
          delivered: false,
          seen: false,
        });

        const savedMsg = await msg.save();

      // 4. Deliver message if receiver is online
        const receiverSocket = onlineUsers.get(receiverId);
        if (receiverSocket) {
          msg.delivered = true;
          console.log("out side receiverSocket",receiverSocket);
          io.to(receiverSocket).emit("privet_massage", savedMsg); 
        }

    }catch(err){
        console.error("❌ Error in private_message:", err);
    }

  })

  // 🔹 Socket.IO file transfer

   const uploads = {};
   
    socket.on('start-upload', (data) => {
        const { fileName } = data;
        const savePath = path.join(__dirname, 'uploads', fileName);

        // Create a new file stream for this upload
        uploads[fileName] = fs.createWriteStream(savePath);
        console.log(`Starting upload: ${fileName}`);
    });


    socket.on('upload-chunk', (data) => {
        if (!data || !data.fileName || !data.chunk) return;
        if (uploads[data.fileName]) {
            uploads[data.fileName].write(Buffer.from(data.chunk));
        }
    });


    socket.on('end-upload', async (data) => {
        if (!data || !data.fileName) return; // ignore bad data
        const { fileName ,senderId,receiverId,fileType,text} = data;

        if (uploads[fileName]) {
            uploads[fileName].end( async() => {
                console.log(`File http://localhost:${PORT}/uploads/${fileName} saved successfully.`);
            });
            // socket.emit('upload-complete', { fileName });

                 const msg = new Message({
                  sender: senderId,
                  receiver: receiverId,
                  text: text || "",
                  attachments:[{
                  fileUrl: `/uploads/${fileName}`,
                  fileType: fileType
                }],
                  delivered: false,
                  seen: false,
                });

                const savedMsg = await msg.save();
                console.log("upload complet")
                const senderSocket = onlineUsers.get(senderId);
                const receiverSocket = onlineUsers.get(receiverId);
                io.to(senderSocket).emit('upload-complete', savedMsg );
                io.to(receiverSocket).emit('upload-complete', savedMsg );
            delete uploads[fileName];
        }

    });

    socket.on('disconnect', () => {
        // console.log('User disconnected');
        // Remove partial files
        for (const fileName in uploads) {
            const upload = uploads[fileName];
            if (upload.stream) {
                upload.stream.end();
                if (!upload.started) continue; // No file created
                fs.unlink(upload.path, (err) => {
                    if (!err) console.log(`Deleted incomplete file: ${fileName}`);
                });
            }
            delete uploads[fileName];
        }
    });
  

})
app.use(
  cors({
    origin: ["http://localhost:5173", `https://your-frontend-domain.com`],
    credentials: true,
  })
);
app.use(express.json());

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// 🔹 Multer storage (for normal REST uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

app.post("/upload", upload.single("file"), (req, res) => {
  res.json({ file: req.file });
});



// API routes
app.use("/api", require("./routes/uploadRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/block", require("./routes/blockRoutes"));
app.use("/api/groups", require("./routes/groupRoutes"));
app.use("/api/group-messages", require("./routes/groupMessageRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Test route
app.get("/hello", (req, res) => {
  res.json({ message: "Hello from Express API!" });
});

// Start server

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
