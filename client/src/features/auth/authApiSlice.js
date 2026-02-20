import { apiSlice } from '../../api/apiSlice';
import { setCredentials } from './authSlice';
import { storeAuthData } from '../../utils/localStorage';

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.success) {
            const { token, userId, name, email, role } = data.data;
            const user = { userId, name, email, role };
            storeAuthData(user, token);
            dispatch(setCredentials({ user, token }));
          }
        } catch (err) {
          // Error handled by component
        }
      },
    }),

    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.success) {
            const { token, userId, name, email, role } = data.data;
            const user = { userId, name, email, role };
            storeAuthData(user, token);
            dispatch(setCredentials({ user, token }));
          }
        } catch (err) {
          // Error handled by component
        }
      },
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApiSlice;
