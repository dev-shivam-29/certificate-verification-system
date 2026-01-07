import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from '../features/api/authApi';
import { certificateApi } from '../features/api/certificateApi';
import { dashboardApi } from '../features/api/dashboardApi';
import authReducer from '../features/auth/authSlice';
import certificateReducer from '../features/certificate/certificateSlice';
import adminReducer from '../features/admin/adminSlice';

const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [certificateApi.reducerPath]: certificateApi.reducer,
    [dashboardApi.reducerPath]: dashboardApi.reducer,
    auth: authReducer,
    certificate: certificateReducer,
    admin: adminReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(certificateApi.middleware)
      .concat(dashboardApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

setupListeners(store.dispatch);

export default store;
