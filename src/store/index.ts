import { configureStore } from '@reduxjs/toolkit';
import camerasReducer from '../slices/camerasSlice';
import clipSearchReducer from '../slices/clipSearchSlice';
import feedBatchReducer from '../slices/feedBatchSlice';
import userReducer from '../slices/userSlice';

export const store = configureStore({
  reducer: {
    cameras: camerasReducer,
    feedBatch: feedBatchReducer,
    user: userReducer,
    clipSearch: clipSearchReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
