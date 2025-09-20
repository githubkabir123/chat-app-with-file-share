// contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);



  // Load user if token exists
  useEffect(() => {
  const loadUser = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    } catch (err) {
      console.error("Auth check failed:", err);
      setToken(null);
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  };
  loadUser();
}, [token]); // ✅ Re-run whenever token changes




  const login = async (newToken) => {
  localStorage.setItem("token", newToken);
  setToken(newToken);

  try {
    const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${newToken}` },
    });
    setUser(res.data);
  } catch (err) {
    console.error("Failed to fetch user after login:", err);
  }
};

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    // navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);