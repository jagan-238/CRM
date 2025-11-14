import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AuthService from "./AuthService";

export const login = createAsyncThunk(
  "auth/login",
  async (data, thunkAPI) => {
    try {
      return await AuthService.login(data);
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response.data);
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (data, thunkAPI) => {
    try {
      return await AuthService.register(data);
    } catch (e) {
      return thunkAPI.rejectWithValue(e.response.data);
    }
  }
);

const initialState = {
  user: JSON.parse(localStorage.getItem("crm_user")) || null,
  token: localStorage.getItem("crm_token") || "",
  isLoading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      localStorage.removeItem("crm_user");
      localStorage.removeItem("crm_token");
      state.user = null;
      state.token = "";
    }
  },
  extraReducers: (builder) => {}
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
