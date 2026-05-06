import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./features/api/apiSlice";
import authSlice from "./features/auth/authSlice";

export const store = configureStore({
    reducer: {
        [apiSlice.reducerPath]: apiSlice.reducer,
        auth: authSlice,
    },
    devTools: process.env.NODE_ENV !== "production",
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(apiSlice.middleware),
});

// On every page load:
// 1. Refresh the access token (uses the refresh_token cookie)
// 2. Load the current user into Redux state
// Both are fire-and-forget — failures are handled silently so the app still renders.
const initializeApp = async () => {
    try {
        await store.dispatch(
            apiSlice.endpoints.refreshToken.initiate(undefined, { forceRefetch: true })
        );
    } catch {
        // Refresh token expired or user not logged in — proceed without auth
    }

    try {
        await store.dispatch(
            apiSlice.endpoints.loadUser.initiate(undefined, { forceRefetch: true })
        );
    } catch {
        // User not authenticated — proceed without user state
    }
};

initializeApp();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
