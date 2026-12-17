import { configureStore } from '@reduxjs/toolkit';
import { authSlice, cartSlice, uiSlice } from './slices';

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    cart: cartSlice.reducer,
    ui: uiSlice.reducer,
  },
});
