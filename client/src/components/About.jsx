import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuth } from "../contexts/AuthContext";
import { fetchReceiver, fetchMessages ,checkBlockStatus} from "../services/chatService";
import axios from "axios";

const About = ({ userId }) => {
  const [receiver, setReceiver] = useState(null);
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [nickname, setNickname] = useState("");
  const [isBlocked, setIsBlocked] = useState(false);


  // 🔹 Fetch user profile
useEffect(() => {
    const loadReceiver = async () => {
      try {
        const res = await fetchReceiver(userId);
        setReceiver(res);
        console.log(res.profileImage)
        setProfile(res)
      } catch (err) {
        console.error("fetchReceiver failed:", err);
      }
    };
    loadReceiver();
    console.log(checkBlockStatus(userId));
  }, [userId]);

  // 🔹 Block / Unblock user
  const toggleBlock = async () => {
    setIsBlocked(!isBlocked);
    
  };

  // 🔹 Save Nickname
  const saveNickname = async () => {
    
  };

  if (!profile) return <p>Loading...</p>;

  return (
    <Container>
      <ProfileImage
        src={`${import.meta.env.VITE_BACKEND_URL}${profile.profileImage || "/uploads/download.png"}`}
        alt="Profile"
      />
      <h2>{profile.firstName} {profile.lastName}</h2>

      <NicknameBox>
        <label>Set Nickname:</label>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Enter nickname"
        />
        <button onClick={saveNickname}>Save</button>
      </NicknameBox>

      <BlockButton onClick={toggleBlock}>
        {isBlocked ? "Unblock User" : "Block User"}
      </BlockButton>
    </Container>
  );
};

export default About;

//
// ---------- Styled Components ----------
//
const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  text-align: center;
`;

const ProfileImage = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin-bottom: 15px;
`;

const NicknameBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 15px 0;

  input {
    padding: 8px;
    border-radius: 8px;
    border: 1px solid #ccc;
  }

  button {
    background: linear-gradient(135deg, #6a11cb, #2575fc);
    color: white;
    border: none;
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
  }
`;

const BlockButton = styled.button`
  background: ${(props) =>
    props.isBlocked ? "linear-gradient(135deg, #ff416c, #ff4b2b)" : "linear-gradient(135deg, #43e97b, #38f9d7)"};
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
`;
