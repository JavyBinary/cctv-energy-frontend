import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ClipSearchState {
  ready: boolean;
  progress: number;
  textEmbeddings: Record<number, number[]>; // Кэш эмбеддингов description_en в Redux
  imageEmbedding: number[] | null;
  error: string | null;
}

const initialState: ClipSearchState = {
  ready: false,
  progress: 0,
  textEmbeddings: {},
  imageEmbedding: null,
  error: null,
};

const clipSearchSlice = createSlice({
  name: 'clipSearch',
  initialState,
  reducers: {
    setModelReady(state, action: PayloadAction<boolean>) {
      state.ready = action.payload;
      if (action.payload) {
        state.progress = 100;
      }
    },
    setModelProgress(state, action: PayloadAction<number>) {
      state.progress = action.payload;
    },
    cacheTextEmbeddings(state, action: PayloadAction<Record<number, number[]>>) {
      state.textEmbeddings = {
        ...state.textEmbeddings,
        ...action.payload,
      };
    },
    setImageEmbedding(state, action: PayloadAction<number[] | null>) {
      state.imageEmbedding = action.payload;
    },
    setSearchError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    clearImageSearch(state) {
      state.imageEmbedding = null;
      state.error = null;
    },
  },
});

export const {
  setModelReady,
  setModelProgress,
  cacheTextEmbeddings,
  setImageEmbedding,
  setSearchError,
  clearImageSearch,
} = clipSearchSlice.actions;

export default clipSearchSlice.reducer;
