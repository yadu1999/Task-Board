import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: fetchBaseQuery({
    baseUrl: (globalThis as any).IS_REACT_TEST_ENV
        ? 'http://localhost/api'
        : '/api',
    credentials: 'include', // Send cookies
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
    fetchFn: (...args) => fetch(...args),
  }),
  tagTypes: ['Task', 'User'],
  endpoints: () => ({}),
});
