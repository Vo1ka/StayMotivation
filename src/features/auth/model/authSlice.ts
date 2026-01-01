import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../../app/store";
import type { User } from "../../../entities/user/types";

const TOKEN_KEY = "motivate_jwt";
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://trackerbackend-so26.onrender.com/api';

const saveToken = (token: string) => {
  console.log('💾 Saving token');
  localStorage.setItem(TOKEN_KEY, token);
};

const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  console.log('🔍 Getting token:', token ? 'exists' : 'missing');
  return token;
};

const removeToken = () => {
  console.log('🗑️ Removing token');
  localStorage.removeItem(TOKEN_KEY);
};

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: getToken(),  // ← Загружаем из localStorage
  isLoading: false,
  error: null,
};

// ========================================
// REGISTER
// ========================================
export const register = createAsyncThunk<
  { access_token: string; user: User },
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
    console.log('📦 Register response:', data);
    
    saveToken(data.access_token);
    
    // ✅ ИСПРАВЛЕНО: fetchMe без аргумента
    await dispatch(fetchMe());
    
    return data;
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка регистрации");
  }
});

// ========================================
// LOGIN
// ========================================
export const login = createAsyncThunk<
  { access_token: string },
  { email: string; password: string },
  { rejectValue: string; dispatch: any }
>("auth/login", async (form, { rejectWithValue, dispatch }) => {
  try {
    console.log('🔐 Login attempt:', form.email);
    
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
    console.log('✅ Login success');
    
    saveToken(data.access_token);
    
    // ✅ ИСПРАВЛЕНО: fetchMe без аргумента
    await dispatch(fetchMe());
    
    return data;
  } catch (e: any) {
    return rejectWithValue(e.message || "Ошибка авторизации");
  }
});

// ========================================
// FETCH ME
// ========================================
export const fetchMe = createAsyncThunk<
  User, 
  void,  // ← Не принимает аргументы
  { state: RootState, rejectValue: string }
>(
  "auth/fetchMe",
  async (_, { getState, rejectWithValue }) => {
    try {
      // Берём токен из state или localStorage
      const accessToken = getState().auth.accessToken || getToken();
      
      console.log('🔍 fetchMe START');
      console.log('  Token:', accessToken ? 'exists' : 'missing');
      
      if (!accessToken) {
        throw new Error("Нет токена");
      }
      
      const url = `${API_BASE_URL}/auth/me`;
      console.log('📡 Fetching:', url);
      
      // ✅ ИСПРАВЛЕНО: Убраны CORS-проблемные заголовки
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      });
      
      console.log('📡 Status:', res.status);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `HTTP ${res.status}`);
      }
      
      const userData = await res.json();
      console.log('✅ fetchMe success:', userData.email);
      
      return userData;
    } catch (e: any) {
      console.error('❌ fetchMe error:', e.message);
      return rejectWithValue(e.message || "Ошибка получения профиля");
    }
  }
);

// ========================================
// SLICE
// ========================================
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      console.log('👋 Logout');
      state.user = null;
      state.accessToken = null;
      removeToken();
    },
  },
  extraReducers: builder => {
    builder
      // REGISTER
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

      // LOGIN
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

      // FETCH ME
      .addCase(fetchMe.pending, (state) => { 
        state.isLoading = true; 
        state.error = null; 
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        console.log('✅ User loaded:', action.payload.email);
        state.isLoading = false;
        state.user = action.payload;
      })
      // ✅ ИСПРАВЛЕНО: НЕ удаляем токен при ошибке
      .addCase(fetchMe.rejected, (state, action) => {
        console.warn('⚠️ fetchMe failed:', action.payload);
        state.isLoading = false;
        state.user = null;
        // ❌ НЕ УДАЛЯЕМ ТОКЕН!
        // state.accessToken = null;
        // removeToken();
        state.error = action.payload || "Ошибка загрузки профиля";
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
