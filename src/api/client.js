import axios from "axios";
// || "http://localhost:5000/api"
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("task_tracker_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const getErrorMessage = (error) =>
  error.response?.data?.message || "Unable to reach the server. Please try again.";
export default api;
