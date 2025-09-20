import React, { useState, useEffect, useRef } from "react";
import styled, { ThemeProvider, createGlobalStyle } from "styled-components";
import { useAuth } from "../contexts/AuthContext";
import io from "socket.io-client";
import { fetchReceiver, fetchMessages } from "../services/chatService";

// ---------- Themes ----------
const lightTheme = {
  background: "linear-gradient(135deg, #f9f9f9, #e0eafc)",
  text: "#222",
  chatBg: "#fff",
  myChatBg: "linear-gradient(135deg, #4facfe, #00f2fe)",
  friendChatBg: "linear-gradient(135deg, #ff9966, #ff5e62)",
  inputBg: "#fff",
};

const darkTheme = {
  background: "linear-gradient(135deg, #1f1c2c, #928dab)",
  text: "#f9f9f9",
  chatBg: "#2c2c2c",
  myChatBg: "linear-gradient(135deg, #6a11cb, #2575fc)",
  friendChatBg: "linear-gradient(135deg, #f7971e, #ffd200)",
  inputBg: "#3c3c3c",
};

// ---------- Global Style ----------
const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    background: ${(props) => props.theme.background};
    color: ${(props) => props.theme.text};
    font-family: 'Poppins', sans-serif;
    transition: background 0.3s ease, color 0.3s ease;
  }
`;

function Inbox({ receiverId: propReceiverId }) {
  const { user } = useAuth();
  const [receiverId, setReceiverId] = useState(propReceiverId);
  const [receiver, setReceiver] = useState(null);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // ---------- Scroll to bottom ----------
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // ---------- Load Receiver & Messages ----------
  useEffect(() => {
    const loadReceiver = async () => {
      try {
        const res = await fetchReceiver(receiverId);
        setReceiver(res);
      } catch (err) {
        console.error("fetchReceiver failed:", err);
      }
    };

    const loadMessages = async () => {
      try {
        const res = await fetchMessages(receiverId);
        setMessages(res);
        scrollToBottom();
      } catch (err) {
        console.error("fetchMessages failed:", err);
      }
    };

    loadReceiver();
    loadMessages();
  }, [receiverId]);

  // ---------- Setup Socket ----------
  useEffect(() => {
    const socket = io(import.meta.env.VITE_BACKEND_URL, {
      auth: { token: localStorage.getItem("token") },
      query: { userId: user._id || "anonymousId" },
    });

    socketRef.current = socket;

    socket.on("privet_massage", (data) => {
      setMessages((prev) => [...prev, data]);
      scrollToBottom();
    });

    socket.on("upload-complete", (savedMsg) => {
      setMessages((prev) => [...prev, savedMsg]);
      scrollToBottom();
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // ---------- Format Timestamps ----------
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // ---------- Send Text Message ----------
  const sendMessage = () => {
    if (!text.trim() && selectedImages.length === 0) return;

    // Send text message only
    if (text.trim()) {
      socketRef.current.emit("privet_massage", {
        text,
        receiverId,
        senderId: user._id,
        timestamp: new Date().toISOString(),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: user._id,
          receiver: receiverId,
          text,
          timestamp: new Date().toISOString(),
        },
      ]);
      setText("");
    }

    // Send selected images
    sendImages();
  };

  // ---------- Send Images Function ----------
  // ---------- File Sending with Socket.IO ----------
const CHUNK_SIZE = 64 * 1024; // 64KB per chunk

const sendImages = () => {
  if (selectedImages.length === 0) return;

  selectedImages.forEach((file) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const arrayBuffer = e.target.result;
      const totalSize = arrayBuffer.byteLength;
      let offset = 0;

      // 🔹 1. Notify backend to start upload
      socketRef.current.emit("start-upload", { fileName: file.name });

      const sendChunk = () => {
        const chunk = arrayBuffer.slice(offset, offset + CHUNK_SIZE);
        socketRef.current.emit("upload-chunk", {
          fileName: file.name,
          chunk,
        });

        offset += CHUNK_SIZE;

        if (offset < totalSize) {
          setTimeout(sendChunk, 10); // throttle a little to avoid blocking
        } else {
          // 🔹 2. Upload completed
          socketRef.current.emit("end-upload", {
            fileName: file.name,
            senderId: user._id,
            receiverId,
            fileType: file.type,
            text: "", // optional
          });

          console.log(`${file.name} upload finished`);
        }
      };

      // 🔹 Start sending chunks
      sendChunk();
    };

    reader.readAsArrayBuffer(file);
  });

  // Reset after sending
  setSelectedImages([]);
  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }
};

// ---------- Handle File Selection with Preview ----------
const handleFileChange = (e) => {
  const files = Array.from(e.target.files);
  setSelectedImages(files);
};


  // ---------- Remove Image from Preview ----------
  const removePreviewImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  // ---------- Toggle Dark Mode ----------
  const toggleDarkMode = ()=>{
        setDarkMode(!darkMode);
        localStorage.setItem("themeMode",darkMode)
    }
  
    useEffect(()=>{
      try{
      let modeTheme = Boolean(localStorage.getItem("themeMode"));
      setDarkMode(modeTheme)
    }catch{}
    },[])

  useEffect(() => {
  scrollToBottom();
}, [messages]);

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <GlobalStyle />
      <Container>
        <Header>
          <ProfileImage
            src={`${import.meta.env.VITE_BACKEND_URL}${
              receiver?.profileImage || "/uploads/download.png"
            }`}
            alt="Profile"
          />
          <h3>Chat with {receiver?.firstName || "Loading..."}</h3>
          <ToggleButton onClick={toggleDarkMode}>
            {darkMode ? "☀️" : "🌙"}
          </ToggleButton>
        </Header>

        <ChatBox>
          <ChatList>
            {messages.map((msg, index) => (
              <MessageWrapper key={index} isSender={msg.sender === user._id}>
                <Message isSender={msg.sender === user._id}>
                  {msg.text && <span>{msg.text}</span>}

                  {/* Show image if exists */}
                  {msg.attachments?.length > 0 &&
                    msg.attachments.map((file, i) => (
                      <img
                        key={i}
                        src={`${import.meta.env.VITE_BACKEND_URL}${file.fileUrl}`}
                        alt="sent"
                        width="150"
                      />
                    ))}
                </Message>
                <Timestamp>{formatTimestamp(msg.timestamp)}</Timestamp>
              </MessageWrapper>
            ))}
            <div ref={messagesEndRef} />
          </ChatList>
        </ChatBox>

        {/* ---------- Image Preview ---------- */}
        {selectedImages.length > 0 && (
          <ImagePreviewContainer>
            {selectedImages.map((file, index) => (
              <PreviewImageWrapper key={index}>
                <PreviewImage src={URL.createObjectURL(file)} alt="preview" />
                <RemoveButton onClick={() => removePreviewImage(index)}>
                  ✕
                </RemoveButton>
              </PreviewImageWrapper>
            ))}
          </ImagePreviewContainer>
        )}

        {/* ---------- Input Area ---------- */}
        <InputArea>
          <FileInput
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileChange}
          />

          <TextInput
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
          />

          {/* Send Image Button */}
          {/* {selectedImages.length > 0 && (
            <SendImageButton onClick={sendImages}>Send Images</SendImageButton>
          )} */}

          <SendButton onClick={sendMessage}>Send</SendButton>
        </InputArea>
      </Container>
    </ThemeProvider>
  );
}

export default Inbox;

//
// ---------- Styled Components ----------
//
const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 10px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
`;

const ProfileImage = styled.img`
  width: 50px;
  height: 50px;
  border-radius: 50%;
`;

const ToggleButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
`;

const ChatBox = styled.div`
  flex: 1;
  overflow-y: auto;
  border-radius: 15px;
  padding: 10px;
  background: ${(props) => props.theme.chatBg};
`;

const ChatList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const MessageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${(props) => (props.isSender ? "flex-end" : "flex-start")};
`;

const Message = styled.div`
  padding: 10px 15px;
  border-radius: 20px;
  max-width: 60%;
  background: ${(props) =>
    props.isSender ? props.theme.myChatBg : props.theme.friendChatBg};
  color: white;
  font-size: 1rem;
  transition: background 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 5px;

  img {
    border-radius: 10px;
    margin-top: 5px;
  }
`;

const Timestamp = styled.span`
  font-size: 0.75rem;
  color: #ccc;
  margin-top: 3px;
`;

const InputArea = styled.div`
  display: flex;
  align-items: center;
  padding: 10px;
  background: ${(props) => props.theme.inputBg};
  border-radius: 10px;
  margin-top: 10px;
`;

const TextInput = styled.input`
  flex: 1;
  padding: 10px;
  border: none;
  outline: none;
  border-radius: 8px;
  background: ${(props) => props.theme.chatBg};
  color: ${(props) => props.theme.text};
`;

const SendButton = styled.button`
  background: linear-gradient(135deg, #6a11cb, #2575fc);
  color: white;
  border: none;
  padding: 10px 15px;
  margin-left: 8px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;

  &:hover {
    opacity: 0.9;
  }
`;

const SendImageButton = styled.button`
  background: linear-gradient(135deg, #ff7eb3, #ff758c);
  color: white;
  border: none;
  padding: 10px 15px;
  margin-left: 8px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;

  &:hover {
    opacity: 0.9;
  }
`;

const FileInput = styled.input`
  margin-right: 8px;
`;

const ImagePreviewContainer = styled.div`
  display: flex;
  gap: 10px;
  padding: 10px;
  background: ${(props) => props.theme.chatBg};
  border-radius: 10px;
  margin-bottom: 10px;
  overflow-x: auto;
`;

const PreviewImageWrapper = styled.div`
  position: relative;
  display: inline-block;
`;

const PreviewImage = styled.img`
  width: 80px;
  height: 80px;
  border-radius: 10px;
  object-fit: cover;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: -5px;
  right: -5px;
  background: #ff4b2b;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  width: 20px;
  height: 20px;
  font-size: 0.8rem;
`;
