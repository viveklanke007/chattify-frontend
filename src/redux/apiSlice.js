import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_REACT}`,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["CurrentUser", "selUser", "selGroup"],
  endpoints: (builder) => ({
    getCurrentUserDetails: builder.query({
      query: () => ({
        url: "userApi/getCurrentDetails",
        method: "POST",
        body: {},
      }),
      providesTags: ["CurrentUser"],
      keepUnusedDataFor: 3600,
    }),

    getUserDetails: builder.query({
      query: (userId) => ({
        url: "userApi/getUserDetails",
        method: "POST",
        body: { userId },
      }),
      providesTags: (result, error, userId) => [
        { type: "selUser", id: userId },
      ],
    }),

    getGroupDetails: builder.query({
      query: (groupId) => ({
        url: "groupApi/getGrpDetails",
        method: "POST",
        body: { groupId },
      }),
      providesTags: (result, error, groupId) => [
        { type: "selGroup", id: groupId },
      ],
    }),
  }),
});

export const {
  useGetCurrentUserDetailsQuery,
  useGetUserDetailsQuery,
  useGetGroupDetailsQuery,
} = api;
