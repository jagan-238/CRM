import api from "../../api/axiosInstance";

const AuthService = {
  login: async (data) => {
    const res = await api.post("/auth/login", data);
    return res.data;
  },

  register: async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },
};

export default AuthService;
