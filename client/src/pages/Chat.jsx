// src/pages/Chat.jsx
import React, { useEffect, useState, useRef } from "react";
import styled, { ThemeProvider, createGlobalStyle } from "styled-components";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import { useAuth } from "../contexts/AuthContext";
import Inbox from "../components/Inbox";
import About from "../components/About";
import useMediaQuery from "../hooks/useMediaQuery"; // ✅ custom hook

// ---------- THEMES ----------
const lightTheme = {
  background: "linear-gradient(135deg, #f9f9f9, #e0eafc)",
  text: "#222",
  sidebarBg: "linear-gradient(135deg, #e0eafc, #cfdef3)",
  sidebarText: "#333",
  chatBg: "#fff",
  borderColor: "#ddd",
};

const darkTheme = {
  background: "linear-gradient(135deg, #1f1c2c, #928dab)",
  text: "#f9f9f9",
  sidebarBg: "linear-gradient(135deg, #2c2c2c, #3c3c3c)",
  sidebarText: "#fff",
  chatBg: "#1f1c2c",
  borderColor: "#444",
};

// ---------- GLOBAL STYLE ----------
const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    background: ${(props) => props.theme.background};
    color: ${(props) => props.theme.text};
    font-family: 'Poppins', sans-serif;
    transition: background 0.4s ease, color 0.4s ease;
  }
`;

const Chat = () => {
  const { user, logout } = useAuth();
  const socketRef = useRef(null);
  const navigate = useNavigate();
  const [receiverId, setReceiverId] = useState("");
  const [users, setUsers] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [activeView, setActiveView] = useState("sidebar"); // sidebar | chat | about

  const changeThemeMode = () => {
    setDarkMode(!darkMode);
    localStorage.setItem("themeMode", !darkMode);
  };

  useEffect(() => {
    try {
      let modeTheme = localStorage.getItem("themeMode") === "true";
      setDarkMode(modeTheme);
    } catch {}
  }, []);

  // ---------- Setup Socket ----------
  useEffect(() => {
    if (!user) {
      return navigate("/login");
    }

    const socket = io(import.meta.env.VITE_BACKEND_URL, {
      auth: { token: localStorage.getItem("token") },
      query: { userId: user._id || "anonymousId" },
    });

    socketRef.current = socket;

    socketRef.current.on("privet_massage", (message) => {
      console.log("Private message received:", message);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // ---------- Fetch Users ----------
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/users/all`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );

        const data = res.data;
        if (Array.isArray(data)) {
          setUsers(data);
        } else if (Array.isArray(data.users)) {
          setUsers(data.users);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
        setUsers([]);
      }
    };

    fetchUsers();
  }, []);

  // ---------- HANDLERS ----------
  const handleUserSelect = (id) => {
    setReceiverId(id);
    if (isMobile) setActiveView("chat"); // ✅ mobile switches view
  };

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <GlobalStyle />
      <Container>
        {/* ---------- DESKTOP/TABLET (≥768) ---------- */}
        {!isMobile && (
          <>
            <Sidebar>
              <SidebarHeader>
                <h2>Users</h2>
                <ToggleButton onClick={changeThemeMode}>
                  {darkMode ? "☀️" : "🌙"}
                </ToggleButton>
              </SidebarHeader>
              <LogoutButton onClick={logout}>Log Out</LogoutButton>
              <ClearChat onClick={() => setReceiverId("")}>
                ❌ Clear Chat
              </ClearChat>
              <UserList>
                {users.map((u) => (
                  <UserItem key={u._id} onClick={() => handleUserSelect(u._id)}>
                    👤 {u.firstName} {u.lastName}
                  </UserItem>
                ))}
              </UserList>
            </Sidebar>

            <ChatWindow>
              {receiverId ? (
                <Inbox
                  key={receiverId}
                  user={user}
                  socket={socketRef.current}
                  receiverId={receiverId}
                />
              ) : (
                <Placeholder>👉 Select a user to start chatting</Placeholder>
              )}
            </ChatWindow>

            <AboutWindow>📌 About Section
              <About userId={receiverId} />
            </AboutWindow>
          </>
        )}

        {/* ---------- MOBILE (<768) ---------- */}
        {isMobile && (
          <>
            {activeView === "sidebar" && (
              <Sidebar>
                <SidebarHeader>
                  <h2>Users</h2>
                  <ToggleButton onClick={changeThemeMode}>
                    {darkMode ? "☀️" : "🌙"}
                  </ToggleButton>
                </SidebarHeader>
                <LogoutButton onClick={logout}>Log Out</LogoutButton>
                <UserList>
                  {users.map((u) => (
                    <UserItem key={u._id} onClick={() => handleUserSelect(u._id)}>
                      👤 {u.firstName} {u.lastName}
                    </UserItem>
                  ))}
                </UserList>
              </Sidebar>
            )}

            {activeView === "chat" && (
              <ChatWindow>
                <BackButton onClick={() => setActiveView("sidebar")}>⬅️ Back</BackButton>
                {receiverId ? (
                  <Inbox
                    key={receiverId}
                    user={user}
                    socket={socketRef.current}
                    receiverId={receiverId}
                  />
                ) : (
                  <Placeholder>👉 Select a user to start chatting</Placeholder>
                )}
                <AboutButton onClick={() => setActiveView("about")}>ℹ️ About
                  
                </AboutButton>
              </ChatWindow>
            )}

            {activeView === "about" && (
              <AboutWindow>
                <BackButton onClick={() => setActiveView("chat")}>⬅️ Back</BackButton>
                <h2>📌 About Section</h2>
              <About userId={receiverId} />
              </AboutWindow>
            )}
          </>
        )}
      </Container>
    </ThemeProvider>
  );
};

export default Chat;

// ---------- STYLED COMPONENTS ----------
const Container = styled.div`
  display: flex;
  width: 100vw;
  min-height: 100vh;
`;

const Sidebar = styled.div`
  background: ${(props) => props.theme.sidebarBg};
  width: 20vw;
  min-width: 250px;
  min-height: 100vh;
  overflow-y: auto;
  border-right: 1px solid ${(props) => props.theme.borderColor};
  display: flex;
  flex-direction: column;
  padding: 15px;
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: ${(props) => props.theme.sidebarText};
`;

const ToggleButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: ${(props) => props.theme.sidebarText};
`;

const LogoutButton = styled.button`
  margin-top: 10px;
  background: linear-gradient(135deg, #ff5e62, #ff9966);
  color: white;
  border: none;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
`;

const ClearChat = styled.div`
  padding: 10px;
  cursor: pointer;
  color: ${(props) => props.theme.sidebarText};
  font-weight: bold;
  margin-top: 10px;
`;

const UserList = styled.div`
  margin-top: 15px;
  flex: 1;
`;

const UserItem = styled.div`
  padding: 10px;
  cursor: pointer;
  color: ${(props) => props.theme.sidebarText};
  border-radius: 6px;
  &:hover {
    background: rgba(255, 255, 255, 0.25);
  }
`;

const ChatWindow = styled.div`
  background: ${(props) => props.theme.chatBg};
  flex: 1;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const AboutWindow = styled.div`
  background: ${(props) => props.theme.chatBg};
  flex: 1;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Placeholder = styled.div`
  text-align: center;
  margin-top: 50px;
  font-size: 1.2rem;
`;

const BackButton = styled.button`
  padding: 10px;
  border: none;
  background: linear-gradient(135deg, #6a11cb, #2575fc);
  color: white;
  font-weight: bold;
  cursor: pointer;
`;

const AboutButton = styled.button`
  padding: 10px;
  border: none;
  background: linear-gradient(135deg, #43e97b, #38f9d7);
  color: white;
  font-weight: bold;
  cursor: pointer;
`;
