import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../../app/store";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  privacy?: "public" | "private" | "friends-only";
}

// Чтение/сохранение токена (можно сделать файлом-утилитой)
const TOKEN_KEY = "motivate_jwt";

const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
const getToken = () => localStorage.getItem(TOKEN_KEY);
const removeToken = () => localStorage.removeItem(TOKEN_KEY);

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: getToken(),
  isLoading: false,
  error: null,
};

export const register = createAsyncThunk<
  { access_token: string }, // response
  { email: string; password: string; name: string },
  { rejectValue: string }
>("auth/register", async (form, { rejectWithValue }) => {
  try {
    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Ошибка регистрации");
    }
    return await res.json();
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка регистрации");
  }
});

export const login = createAsyncThunk<
  { access_token: string }, // backend возвращает access_token
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (form, { rejectWithValue }) => {
  try {
    const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Ошибка авторизации");
    }
    return await res.json();
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка авторизации");
  }
});

export const fetchMe = createAsyncThunk<User, void, { state: RootState, rejectValue: string }>(
  "auth/fetchMe",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().auth.accessToken || getToken();
      if (!accessToken) throw new Error("Нет токена");
      const res = await fetch("http://localhost:3000/profile/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) {
        throw new Error("Ошибка авторизации");
      }
      return await res.json();
    } catch (e: any) {
      return rejectWithValue(e.message || "Ошибка получения профиля");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      removeToken();
    },
  },
  extraReducers: builder => {
    builder
      .addCase(register.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
        saveToken(action.payload.access_token);
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Ошибка регистрации";
      })

      .addCase(login.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
        saveToken(action.payload.access_token);
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Ошибка входа";
      })

      .addCase(fetchMe.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        removeToken();
        state.error = action.payload || "Ошибка авторизации. Войдите заново!";
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
