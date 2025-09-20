// ./pages/Register.jsx
import React, { useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    font-family: 'Poppins', sans-serif;
    background: linear-gradient(135deg, #ff758c, #ff7eb3, #6a11cb, #2575fc);
    background-size: 400% 400%;
    animation: gradientBG 10s ease infinite;
  }

  @keyframes gradientBG {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
`;

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    gender: "",
    birthday: "",
    profileImage: null,
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/register`,
        formDataToSend,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res.status === 200) {
        alert("Registration successful!");
        navigate("/login");
      }
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed");
    }
  };

  return (
    <>
      <GlobalStyle />
      <Wrapper>
        <Card>
          <Title>Create Your Account 🎉</Title>
          <Subtitle>Join us to start chatting</Subtitle>

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <Form onSubmit={handleRegister}>
            <Input type="text" name="firstName" placeholder="First Name" onChange={handleChange} />
            <Input type="text" name="lastName" placeholder="Last Name" onChange={handleChange} />
            <Input type="email" name="email" placeholder="Email" onChange={handleChange} />
            <Input type="password" name="password" placeholder="Password" onChange={handleChange} />
            <Input type="date" name="birthday" onChange={handleChange} />

            <Select name="gender" onChange={handleChange}>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>

            <FileInput type="file" name="profileImage" accept="image/*" onChange={handleChange} />

            <Button type="submit">Register</Button>

            <LoginText>
              Already have an account?{" "}
              <LoginLink onClick={() => navigate("/login")}>Login</LoginLink>
            </LoginText>
          </Form>
        </Card>
      </Wrapper>
    </>
  );
};

export default Register;

//
// ---------- Styled Components ----------
//
const Wrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
`;

const Card = styled.div`
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(15px);
  border-radius: 16px;
  padding: 40px 30px;
  max-width: 400px;
  width: 100%;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.8s ease;

  @keyframes fadeIn {
    0% { transform: translateY(-30px); opacity: 0; }
    100% { transform: translateY(0); opacity: 1; }
  }
`;

const Title = styled.h2`
  color: #fff;
  font-size: 2rem;
  margin-bottom: 10px;
`;

const Subtitle = styled.p`
  color: #eee;
  font-size: 1rem;
  margin-bottom: 30px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
`;

const Input = styled.input`
  background: rgba(255, 255, 255, 0.25);
  border: none;
  outline: none;
  padding: 12px;
  margin-bottom: 20px;
  border-radius: 10px;
  color: #fff;
  font-size: 1rem;
  transition: 0.3s ease;

  &::placeholder { color: #ddd; }

  &:focus {
    background: rgba(255, 255, 255, 0.35);
    box-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
  }
`;

const Select = styled.select`
  background: rgba(255, 255, 255, 0.25);
  border: none;
  outline: none;
  padding: 12px;
  margin-bottom: 20px;
  border-radius: 10px;
  color: #fff;
  font-size: 1rem;
  transition: 0.3s ease;

  option { color: #333; }
`;

const FileInput = styled.input`
  margin-bottom: 20px;
  color: #fff;
`;

const Button = styled.button`
  background: linear-gradient(135deg, #6a11cb, #2575fc, #ff758c);
  background-size: 200% 200%;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 10px;
  font-size: 1.1rem;
  cursor: pointer;
  font-weight: bold;
  transition: 0.4s ease;

  &:hover {
    background-position: right center;
    transform: translateY(-2px);
  }
`;

const LoginText = styled.p`
  color: #fff;
  font-size: 0.9rem;
  margin-top: 15px;
`;

const LoginLink = styled.span`
  color: #ffdf5e;
  font-weight: bold;
  cursor: pointer;
  transition: color 0.3s ease;

  &:hover {
    color: #fff176;
    text-decoration: underline;
  }
`;

const ErrorMessage = styled.p`
  color: #ff4b4b;
  font-size: 0.85rem;
  margin-bottom: 15px;
`;
