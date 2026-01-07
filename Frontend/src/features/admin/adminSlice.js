import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  stats: null,
  profile: null,
  loading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setStats: (state, { payload }) => {
      state.stats = payload;
    },
    setProfile: (state, { payload }) => {
      state.profile = payload;
    },
    setLoading: (state, { payload }) => {
      state.loading = payload;
    },
    setError: (state, { payload }) => {
      state.error = payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setStats,
  setProfile,
  setLoading,
  setError,
  clearError,
} = adminSlice.actions;

export default adminSlice.reducer;

