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

export const certificateApi = createApi({
  reducerPath: 'certificateApi',
  baseQuery,
  tagTypes: ['Certificate'],
  endpoints: (builder) => ({
    getCertificate: builder.query({
      query: (id) => `/certificates/${id}`,
      providesTags: (result, error, id) => [{ type: 'Certificate', id }],
    }),
    getAllCertificates: builder.query({
      query: () => '/certificates',
      providesTags: ['Certificate'],
    }),
    createCertificate: builder.mutation({
      query: (data) => ({
        url: '/certificates',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Certificate'],
    }),
    uploadCertificates: builder.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: '/certificates/upload',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Certificate'],
    }),
    verifyCertificate: builder.mutation({
      query: (id) => ({
        url: `/certificates/${id}/verify`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Certificate', id }],
    }),
    downloadCertificate: builder.query({
      query: (id) => ({
        url: `/certificates/${id}/download`,
        responseHandler: async (response) => {
          if (!response.ok) {
            throw new Error('Download failed');
          }
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `certificate-${id}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          return { data: 'Downloaded' };
        },
      }),
    }),
  }),
});

export const {
  useGetCertificateQuery,
  useGetAllCertificatesQuery,
  useCreateCertificateMutation,
  useUploadCertificatesMutation,
  useVerifyCertificateMutation,
  useLazyDownloadCertificateQuery,
} = certificateApi;

