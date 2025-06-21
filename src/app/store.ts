import { configureStore } from '@reduxjs/toolkit';
import authReducer from './../features/auth/model/authSlice'
export const store = configureStore({
  reducer: {
    auth: authReducer,
    // goals: goalsReducer,
    // ...наполняется по мере развития
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
