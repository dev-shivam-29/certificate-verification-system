import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentCertificate: null,
  certificates: [],
  loading: false,
  error: null,
  searchQuery: '',
};

const certificateSlice = createSlice({
  name: 'certificate',
  initialState,
  reducers: {
    setCurrentCertificate: (state, { payload }) => {
      state.currentCertificate = payload;
    },
    clearCurrentCertificate: (state) => {
      state.currentCertificate = null;
    },
    setSearchQuery: (state, { payload }) => {
      state.searchQuery = payload;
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
  setCurrentCertificate,
  clearCurrentCertificate,
  setSearchQuery,
  setLoading,
  setError,
  clearError,
} = certificateSlice.actions;

export default certificateSlice.reducer;

