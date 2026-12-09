import axios from "axios";
const API = axios.create({
    baseURL: "https://cold-slot-bqyg.vercel.app"
});

export default API;