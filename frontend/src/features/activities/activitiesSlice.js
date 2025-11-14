import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import ActivitiesService from "./ActivitiesService";

export const fetchActivities = createAsyncThunk(
  "activities/fetchAll",
  async (leadId, thunkAPI) => {
    try {
      return await ActivitiesService.getActivitiesForLead(leadId);
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data);
    }
  }
);

export const createActivity = createAsyncThunk(
  "activities/create",
  async (data, thunkAPI) => {
    try {
      return await ActivitiesService.createActivity(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data);
    }
  }
);

const activitiesSlice = createSlice({
  name: "activities",
  initialState: {
    activities: [],
    isLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivities.pending, (st) => {
        st.isLoading = true;
      })
      .addCase(fetchActivities.fulfilled, (st, action) => {
        st.isLoading = false;
        st.activities = action.payload.activities;
      })
      .addCase(fetchActivities.rejected, (st) => {
        st.isLoading = false;
      })

      .addCase(createActivity.pending, (st) => {
        st.isLoading = true;
      })
      .addCase(createActivity.fulfilled, (st, action) => {
        st.isLoading = false;
        st.activities.push(action.payload);
      })
      .addCase(createActivity.rejected, (st) => {
        st.isLoading = false;
      });
  }
});

export default activitiesSlice.reducer;
