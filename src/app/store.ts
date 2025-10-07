import { configureStore } from '@reduxjs/toolkit';
import authReducer from './../features/auth/model/authSlice'
import { api } from '../shared/api/baseApi';
import workspaceReducer from './../features/workspace/model/workspaceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
    workspace: workspaceReducer,

  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
