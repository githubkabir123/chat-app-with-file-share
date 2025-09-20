// ./api/axios.js
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
console.log(API_BASE_URL)
  console.log("API_BASE_URL:", API_BASE_URL);
const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});


API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
