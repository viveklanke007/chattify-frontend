// src/redux/store.js
import { configureStore } from "@reduxjs/toolkit";
import { api } from "./apiSlice";

export const store = configureStore({
  reducer: {
    // Required: Add the RTK Query generated reducer
    [api.reducerPath]: api.reducer,
    // Add other slices (e.g., for unread counts, if you decide to use them) here
  },
  // Required: Add the RTK Query middleware
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});
