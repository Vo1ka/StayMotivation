import { configureStore } from '@reduxjs/toolkit';
import authReducer from './../features/auth/model/authSlice'
import { api } from '../shared/api/baseApi';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer
    // goals: goalsReducer,
    // ...наполняется по мере развития
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
