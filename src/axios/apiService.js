import axios from "axios";
import Cookies from "js-cookie";

const base = import.meta.env.VITE_BASE_URL;

const apiService = axios.create({
  baseURL: base,
  headers: {
    "Content-Type": "application/json",
  },
});

apiService.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const getApi = async (endpoint, params = {}) => {
  return apiService.get(endpoint, { params });
};

// Automatically handle JSON and File Uploads
const postApi = async (endpoint, data, isFile = false) => {
  const headers = isFile
    ? { "Content-Type": "multipart/form-data" }
    : { "Content-Type": "application/json" };

  return apiService.post(endpoint, data, { headers });
};

const putApi = async (endpoint, data) => {
  return apiService.put(endpoint, data);
};

const deleteApi = async (endpoint) => {
  return apiService.delete(endpoint);
};

export { getApi, postApi, putApi, deleteApi };
