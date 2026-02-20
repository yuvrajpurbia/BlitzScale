import { apiSlice } from '../../api/apiSlice';

export const productsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all products (public)
    getProducts: builder.query({
      query: (params) => ({
        url: '/products',
        params: params?.flashSaleOnly ? { flashSaleActive: 'true' } : undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ _id }) => ({ type: 'Product', id: _id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),

    // Get single product (public)
    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),

    // Create product (admin only)
    createProduct: builder.mutation({
      query: (productData) => ({
        url: '/products',
        method: 'POST',
        body: productData,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    // Update flash sale (admin only)
    updateFlashSale: builder.mutation({
      query: ({ id, ...flashSaleData }) => ({
        url: `/products/${id}/flash-sale`,
        method: 'PATCH',
        body: flashSaleData,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateFlashSaleMutation,
} = productsApiSlice;
