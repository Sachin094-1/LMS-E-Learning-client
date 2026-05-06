import { apiSlice } from "../api/apiSlice";

export const userApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAllUsers: builder.query({
            query: () => ({
                url: "get-users",
                method: "GET",
                credentials: "include" as const,
            }),
            providesTags: ["User"],
        }),
        deleteUser: builder.mutation({
            query: (id: string) => ({
                url: `delete-user/${id}`,
                method: "DELETE",
                credentials: "include" as const,
            }),
            invalidatesTags: ["User"],
        }),
        sendEmailNotification: builder.mutation({
            query: ({ userId, subject, message }: { userId: string; subject: string; message: string }) => ({
                url: "send-email-notification",
                method: "POST",
                body: { userId, subject, message },
                credentials: "include" as const,
            }),
        }),
        updateUserRole: builder.mutation({
            query: ({ id, role }: { id: string; role: string }) => ({
                url: "update-user-role",
                method: "PUT",
                body: { id, role },
                credentials: "include" as const,
            }),
            invalidatesTags: ["User"],
        }),
        getUsersAnalytics: builder.query({
            query: () => ({
                url: "get-users-analytics",
                method: "GET",
                credentials: "include" as const,
            }),
        }),
    })
});

export const {
    useGetAllUsersQuery,
    useDeleteUserMutation,
    useSendEmailNotificationMutation,
    useUpdateUserRoleMutation,
    useGetUsersAnalyticsQuery,
} = userApi;

// Re-export profile hooks from authApi so existing imports keep working
export {
    useEditProfileMutation, useUpdateAvatarMutation, useUpdatePasswordMutation
} from "../auth/authApi";

