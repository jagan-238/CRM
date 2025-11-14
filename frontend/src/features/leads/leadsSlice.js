import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import LeadsService from "./LeadsService";

export const fetchLeads = createAsyncThunk(
  "leads/fetchAll",
  async (_, thunkAPI) => {
    try {
      return await LeadsService.getLeads();
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data);
    }
  }
);

export const fetchLeadById = createAsyncThunk(
  "leads/fetchOne",
  async (id, thunkAPI) => {
    try {
      return await LeadsService.getLeadById(id);
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data);
    }
  }
);

const leadsSlice = createSlice({
  name: "leads",
  initialState: {
    leads: [],
    selectedLead: null,
    isLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeads.pending, (st) => {
        st.isLoading = true;
      })
      .addCase(fetchLeads.fulfilled, (st, action) => {
        st.isLoading = false;
        st.leads = action.payload.leads || action.payload;
      })
      .addCase(fetchLeads.rejected, (st) => {
        st.isLoading = false;
      })

      .addCase(fetchLeadById.pending, (st) => {
        st.isLoading = true;
      })
      .addCase(fetchLeadById.fulfilled, (st, action) => {
        st.isLoading = false;
        st.selectedLead = action.payload;
      })
      .addCase(fetchLeadById.rejected, (st) => {
        st.isLoading = false;
      });
  }
});

export default leadsSlice.reducer;
