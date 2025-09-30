import axios from "axios";

const api = axios.create({
    baseURL: "https://allohealth-backend-24fl.onrender.com/api/v1",
    withCredentials: true,
});

export default api;
