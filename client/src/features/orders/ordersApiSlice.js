import { apiSlice } from '../../api/apiSlice';

export const ordersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Create order (buy product)
    createOrder: builder.mutation({
      query: (productId) => ({
        url: '/orders/buy',
        method: 'POST',
        body: { productId },
      }),
      invalidatesTags: [
        { type: 'Order', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    // Get current user's orders
    getMyOrders: builder.query({
      query: ({ limit = 20, offset = 0 } = {}) => ({
        url: '/orders/my-orders',
        params: { limit, offset },
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ _id }) => ({ type: 'Order', id: _id })),
              { type: 'Order', id: 'LIST' },
            ]
          : [{ type: 'Order', id: 'LIST' }],
    }),

    // Get order by ID
    getOrderById: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),

    // Get order status with job info (for polling)
    getOrderStatus: builder.query({
      query: (id) => `/orders/${id}/status`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),

    // Get all orders (admin only)
    getAllOrders: builder.query({
      query: ({ status, productId, limit = 50, offset = 0 } = {}) => ({
        url: '/orders',
        params: { status, productId, limit, offset },
      }),
      providesTags: (result) =>
        result?.data?.orders
          ? [
              ...result.data.orders.map(({ _id }) => ({ type: 'Order', id: _id })),
              { type: 'Order', id: 'LIST' },
            ]
          : [{ type: 'Order', id: 'LIST' }],
    }),

    // Get queue stats (admin only)
    getQueueStats: builder.query({
      query: () => '/orders/queue/stats',
      providesTags: ['QueueStats'],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetMyOrdersQuery,
  useGetOrderByIdQuery,
  useGetOrderStatusQuery,
  useGetAllOrdersQuery,
  useGetQueueStatsQuery,
} = ordersApiSlice;
