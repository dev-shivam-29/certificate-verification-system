import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const dashboardApi = createApi({
  reducerPath: 'dashboardApi',
  baseQuery,
  tagTypes: ['Dashboard', 'Admin'],
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: () => '/admin/stats',
      providesTags: ['Dashboard'],
    }),
    getProfile: builder.query({
      query: () => '/admin/profile',
      providesTags: ['Admin'],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/admin/profile',
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Admin'],
    }),
    updatePassword: builder.mutation({
      query: (data) => ({
        url: '/admin/update-password',
        method: 'PATCH',
        body: data,
      }),
    }),
    getAllAdmins: builder.query({
      query: () => '/admin',
      providesTags: ['Admin'],
    }),
  }),
});

export const {
  useGetDashboardStatsQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
  useGetAllAdminsQuery,
} = dashboardApi;

