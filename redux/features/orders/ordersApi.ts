import { apiSlice } from "../api/apiSlice";

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStripePublishableKey: builder.query<{ publishableKey: string }, void>({
      query: () => ({
        url: "payment/stripe-publishable-key",
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    createPaymentIntent: builder.mutation<
      { success: boolean; client_secret: string },
      { amount: number }
    >({
      query: (data) => ({
        url: "payment/create-payment-intent",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
    }),
    createOrder: builder.mutation<
      { success: boolean; order: object },
      { courseId: string; payment_info: object }
    >({
      query: (data) => ({
        url: "create-order",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
    }),
  }),
});

export const {
  useGetStripePublishableKeyQuery,
  useCreatePaymentIntentMutation,
  useCreateOrderMutation,
} = ordersApi;
