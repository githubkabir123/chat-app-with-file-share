// ./pages/Login.jsx
import React, { useEffect, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

// ---------- Global Style ----------
const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    font-family: 'Poppins', sans-serif;
    background: linear-gradient(135deg, #6a11cb, #2575fc, #ff758c);
    background-size: 400% 400%;
    animation: gradientBG 10s ease infinite;
  }

  @keyframes gradientBG {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
`;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { token, login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login`, {
        email,
        password,
      });

      const token = res.data.token;
      if (token) {
        login(token);
        navigate("/");
      }
    } catch (error) {
      if (error.response) {
        setError(error.response.data.msg);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token, navigate]);

  return (
    <>
      <GlobalStyle />
      <Wrapper>
        <Card>
          <Title>Welcome Back 👋</Title>
          <Subtitle>Login to continue</Subtitle>

          <Form onSubmit={handleLogin}>
            <Input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <ErrorMessage>{error}</ErrorMessage>}

            <Button type="submit">Login</Button>

            <RegisterText>
              Don't have an account?{" "}
              <RegisterLink onClick={() => navigate("/register")}>
                Register
              </RegisterLink>
            </RegisterText>
          </Form>
        </Card>
      </Wrapper>
    </>
  );
};

export default Login;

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
    0% {
      transform: translateY(-30px);
      opacity: 0;
    }
    100% {
      transform: translateY(0);
      opacity: 1;
    }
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

  &::placeholder {
    color: #ddd;
  }

  &:focus {
    background: rgba(255, 255, 255, 0.35);
    box-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
  }
`;

const Button = styled.button`
  background: linear-gradient(135deg, #ff758c, #ff7eb3, #6a11cb);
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

const RegisterText = styled.p`
  color: #fff;
  font-size: 0.9rem;
  margin-top: 15px;
`;

const RegisterLink = styled.span`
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
