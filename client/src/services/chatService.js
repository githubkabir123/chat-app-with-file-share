// src/services/chatService.js
import axios from "axios";
import io from "socket.io-client";

const socket = io.connect(`${import.meta.env.VITE_BACKEND_URL}`, {
  auth: { token: localStorage.getItem("token") },
});

// -------- User/Receiver Fetching --------
export const fetchReceiver = async (receiverId) => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/api/auth/receiver`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        params: { receiverId },
      }
    );
    return res.data;
  } catch (err) {
    console.error("Receiver fetch failed:", err);
    throw err;
  }
};

// -------- Messages (API if needed) --------
export const fetchMessages = async (receiverId) => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/api/messages/${receiverId}`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        params: { receiverId },
      }
    );
    return res.data; // should return an array of messages
  } catch (err) {
    console.error("Message fetch failed:", err);
    return [];
  }
};

// -------- Socket Actions --------
export const registerUser = (userId) => {
  socket.emit("register_user", { userId });
};

export const sendMessage = (msg) => {
  socket.emit("privet_massage", msg);
};

export const onMessageReceived = (callback) => {
  socket.on("privet_massage", callback);
};

export const offMessageReceived = () => {
  socket.off("privet_massage");
};

export default socket;


// 🔹 Check block status
export const checkBlockStatus = async (userId) => {
  try {
    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/api/block/status/${userId}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    console.log(res)
    return res.data; // { blockedByMe: true/false, blockedMe: true/false }
  } catch (err) {
    console.error("Failed to check block status", err);
    return { blockedByMe: false, blockedMe: false };
  }
};

// 🔹 Block user
export const blockUser = async (userId) => {
  try {
    const res = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/block/block/${userId}`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    return res.data;
  } catch (err) {
    console.error("Failed to block user", err);
  }
};

// 🔹 Unblock user
export const unblockUser = async (userId) => {
  try {
    const res = await axios.delete(
      `${import.meta.env.VITE_BACKEND_URL}/api/block/unblock/${userId}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    return res.data;
  } catch (err) {
    console.error("Failed to unblock user", err);
  }
};
