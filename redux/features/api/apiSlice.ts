import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { userLoggedIn } from "../auth/authSlice";

export const apiSlice = createApi({
    reducerPath: "api",
    tagTypes: ["Courses", "User", "Layout"],
    baseQuery: fetchBaseQuery({
        // Build baseUrl at call time so it always picks up the env var correctly.
        // NEXT_PUBLIC_SERVER_URI must not have a trailing slash in .env.
        baseUrl: (process.env.NEXT_PUBLIC_SERVER_URI ?? "http://localhost:8000/api/v1") + "/",
        prepareHeaders: (headers) => {
            return headers;
        },
    }),
    endpoints: (builder) => ({
        refreshToken: builder.query({
            query: () => ({
                url: "refresh",
                method: "GET",
                credentials: "include" as const,
            }),
        }),
        loadUser: builder.query({
            query: () => ({
                url: "me",
                method: "GET",
                credentials: "include" as const,
            }),
            // /me returns { success: true, user: {...} }
            // The access token is in an httpOnly cookie — not in the response body.
            async onQueryStarted(_arg, { queryFulfilled, dispatch }) {
                try {
                    const result = await queryFulfilled;
                    dispatch(
                        userLoggedIn({
                            accessToken: result.data.accessToken ?? "",
                            user: result.data.user,
                        })
                    );
                } catch {
                    // User is not logged in — silently ignore
                }
            },
            providesTags: ["User"],
        }),
    }),
});

export const { useRefreshTokenQuery, useLoadUserQuery } = apiSlice;
