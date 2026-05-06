import { apiSlice } from '../api/apiSlice';

export const coursesApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createCourse: builder.mutation({
            query: (data) => ({
                url: 'create-course',
                method: 'POST',
                body: data,
                credentials: 'include' as const,
            }),
            invalidatesTags: ["Courses"],
        }),
        editCourse: builder.mutation({
            query: ({ id, data }) => ({
                url: `edit-course/${id}`,
                method: 'PUT',
                body: data,
                credentials: 'include' as const,
            }),
            invalidatesTags: ["Courses"],
        }),
        getAllCourses: builder.query({
            query: () => ({
                url: 'get-courses',
                method: 'GET',
                credentials: 'include' as const,
            }),
            providesTags: ["Courses"],
        }),
        getAllCoursesAdmin: builder.query({
            query: () => ({
                url: 'get-admin-courses',
                method: 'GET',
                credentials: 'include' as const,
            }),
            providesTags: ["Courses"],
        }),
        getSingleCourse: builder.query({
            query: (id: string) => ({
                url: `get-course/${id}`,
                method: 'GET',
                credentials: 'include' as const,
            }),
            providesTags: ["Courses"],
        }),
        deleteCourse: builder.mutation({
            query: (id: string) => ({
                url: `delete-course/${id}`,
                method: 'DELETE',
                credentials: 'include' as const,
            }),
            invalidatesTags: ["Courses"],
        }),
        getCoursesAnalytics: builder.query({
            query: () => ({
                url: 'get-courses-analytics',
                method: 'GET',
                credentials: 'include' as const,
            }),
        }),
        getOrdersAnalytics: builder.query({
            query: () => ({
                url: 'get-orders-analytics',
                method: 'GET',
                credentials: 'include' as const,
            }),
        }),
        getRevenueAnalytics: builder.query({
            query: () => ({
                url: 'get-revenue-analytics',
                method: 'GET',
                credentials: 'include' as const,
            }),
        }),
        getAllOrders: builder.query({
            query: () => ({
                url: 'get-orders',
                method: 'GET',
                credentials: 'include' as const,
            }),
        }),
    }),
});

export const {
    useCreateCourseMutation,
    useEditCourseMutation,
    useGetAllCoursesQuery,
    useGetAllCoursesAdminQuery,
    useGetSingleCourseQuery,
    useDeleteCourseMutation,
    useGetCoursesAnalyticsQuery,
    useGetOrdersAnalyticsQuery,
    useGetRevenueAnalyticsQuery,
    useGetAllOrdersQuery,
} = coursesApi;
