import { apiSlice } from "../api/apiSlice";

export const newsletterApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    subscribeNewsletter: builder.mutation<
      { success: boolean; message: string },
      { email: string }
    >({
      query: (data) => ({
        url: "newsletter/subscribe",
        method: "POST",
        body: data,
      }),
    }),
    unsubscribeNewsletter: builder.mutation<
      { success: boolean; message: string },
      { email: string }
    >({
      query: (data) => ({
        url: "newsletter/unsubscribe",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useSubscribeNewsletterMutation,
  useUnsubscribeNewsletterMutation,
} = newsletterApi;
