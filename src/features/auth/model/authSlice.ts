import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../../app/store";
import type { User } from "../../../entities/user/types";

const TOKEN_KEY = "motivate_jwt";
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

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
  { access_token: string; user: User }, // << теперь Backend возвращает и то, и то
  { email: string; password: string; name: string },
  { rejectValue: string; dispatch: any }
>("auth/register", async (form, { rejectWithValue, dispatch }) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Ошибка регистрации");
    }
    const data = await res.json();
    
    console.log('📦 Register response:', data); // DEBUG
    
    // Сохраняем токен
    saveToken(data.access_token);
    
    // Загружаем профиль с токеном
    await dispatch(fetchMe(data.access_token));
    
    return data;
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка регистрации");
  }
});

export const login = createAsyncThunk<
  { access_token: string },
  { email: string; password: string },
  { rejectValue: string; dispatch: any }
>("auth/login", async (form, { rejectWithValue, dispatch }) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Ошибка авторизации");
    }
    const data = await res.json();
    
    // Сохраняем токен ОДИН РАЗ здесь
    saveToken(data.access_token);
    
    // Загружаем профиль с токеном
    await dispatch(fetchMe(data.access_token));
    
    return data;
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка авторизации");
  }
});

export const fetchMe = createAsyncThunk<
  User, 
  string | void,
  { state: RootState, rejectValue: string }
>(
  "auth/fetchMe",
  async (token, { getState, rejectWithValue }) => {
    try {
      // Приоритет: переданный токен → state → localStorage
      const accessToken = token || getState().auth.accessToken || getToken();
      
      console.log('🔍 fetchMe accessToken:', accessToken?.substring(0, 20) + '...'); // DEBUG
      
      if (!accessToken) throw new Error("Нет токена");
      
      const res = await fetch(`${API_BASE_URL}/profile/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      console.log('📡 fetchMe status:', res.status); // DEBUG
      
      if (!res.ok) {
        const errorData = await res.json();
        console.error('❌ fetchMe error:', errorData); // DEBUG
        throw new Error(errorData.message || "Ошибка авторизации");
      }
      
      const userData = await res.json();
      console.log('✅ fetchMe success:', userData); // DEBUG
      
      return userData;
    } catch (e: any) {
      console.error('❌ fetchMe catch:', e); // DEBUG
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
      .addCase(register.pending, (state) => { 
        state.isLoading = true; 
        state.error = null; 
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Ошибка регистрации";
      })

      .addCase(login.pending, (state) => { 
        state.isLoading = true; 
        state.error = null; 
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Ошибка входа";
      })

      .addCase(fetchMe.pending, (state) => { 
        state.isLoading = true; 
        state.error = null; 
      })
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
