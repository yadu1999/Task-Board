import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ApiResponse, Task, CreateTaskRequest, UpdateTaskRequest } from '../types';

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: (globalThis as any).IS_REACT_TEST_ENV ? 'http://localhost/api/tasks' : '/api/tasks',
    credentials: 'include',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Task'],
  endpoints: (builder) => ({
    getTasks: builder.query<ApiResponse<{ tasks: Task[] }>, void>({
      query: () => '/',
      providesTags: (result) =>
        result?.data?.tasks
          ? [
              ...result.data.tasks.map(({ id }) => ({ type: 'Task' as const, id })),
              { type: 'Task', id: 'LIST' },
            ]
          : [{ type: 'Task', id: 'LIST' }],
    }),

    getTaskById: builder.query<ApiResponse<{ task: Task }>, string>({
      query: (id) => `/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Task', id }],
    }),

    createTask: builder.mutation<ApiResponse<{ task: Task }>, CreateTaskRequest>({
      query: (body) => ({ url: '/', method: 'POST', body }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),

    updateTask: builder.mutation<
      ApiResponse<{ task: Task }>,
      { id: string; data: UpdateTaskRequest }
    >({
      query: ({ id, data }) => ({ url: `/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Task', id },
        { type: 'Task', id: 'LIST' },
      ],
    }),

    deleteTask: builder.mutation<ApiResponse<{ task: Task }>, string>({
      query: (id) => ({ url: `/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = tasksApi;
