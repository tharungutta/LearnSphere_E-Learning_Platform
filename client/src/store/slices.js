import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { get, post } from '../api/client';

export const fetchMe = createAsyncThunk('auth/me', async () => {
  const r = await get('/api/auth/me');
  return r.user;
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await post('/api/auth/logout');
});

const savedCart = (() => {
  try { return JSON.parse(localStorage.getItem('tt_cart') || '[]'); } catch { return []; }
})();

export const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle' },
  reducers: {
    setUser(state, action) { state.user = action.payload; state.status = 'ready'; },
    clearUser(state) { state.user = null; state.status = 'ready'; },
  },
  extraReducers: (b) => {
    b.addCase(fetchMe.pending, (s) => { s.status = 'loading'; })
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload; s.status = 'ready'; })
      .addCase(fetchMe.rejected, (s) => { s.user = null; s.status = 'ready'; })
      .addCase(logoutUser.fulfilled, (s) => { s.user = null; s.status = 'ready'; });
  },
});

export const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: savedCart, open: false },
  reducers: {
    addToCart(state, action) {
      const c = action.payload;
      if (!state.items.some((x) => x.slug === c.slug)) {
        state.items.push(c);
        localStorage.setItem('tt_cart', JSON.stringify(state.items));
      }
      state.open = true;
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((x) => x.slug !== action.payload);
      localStorage.setItem('tt_cart', JSON.stringify(state.items));
    },
    clearCart(state) {
      state.items = [];
      localStorage.setItem('tt_cart', '[]');
    },
    setCartOpen(state, action) { state.open = action.payload; },
  },
});

export const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: (() => { try { return localStorage.getItem('ls-theme') || 'light'; } catch { return 'light'; } })(),
    toasts: [],
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('ls-theme', state.theme);
        document.documentElement.classList.toggle('dark', state.theme === 'dark');
      } catch {}
    },
    pushToast(state, action) {
      state.toasts.push({ id: Date.now() + Math.random(), ...action.payload });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export const { addToCart, removeFromCart, clearCart, setCartOpen } = cartSlice.actions;
export const { toggleTheme, pushToast, dismissToast } = uiSlice.actions;
