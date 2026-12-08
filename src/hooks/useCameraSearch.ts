import { useEffect, useMemo, useRef } from 'react';
import { cosineSimilarity } from '../modules/math';
import { CameraModel } from '../modules/types';
import { SIMILARITY_THRESHOLD, TOP_K } from '../search_config';
import {
  cacheTextEmbeddings,
  clearImageSearch,
  setImageEmbedding,
  setModelProgress,
  setModelReady,
  setSearchError,
} from '../slices/clipSearchSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export interface ProcessedCamera extends CameraModel {
  score: number;
}

export const useCameraSearch = (currentPageCameras: CameraModel[]) => {
  const dispatch = useAppDispatch();
  const { ready, progress, textEmbeddings, imageEmbedding, error } = useAppSelector(
    (state) => state.clipSearch
  );

  const workerRef = useRef<Worker | null>(null);
  const requestedRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const worker = new Worker(new URL('../workers/search.worker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent) => {
      const { type, data } = event.data;
      switch (type) {
        case 'progress':
          if (data?.status === 'progress' && typeof data.progress === 'number') {
            dispatch(setModelProgress(data.progress));
          } else if (data?.status === 'ready') {
            dispatch(setModelReady(true));
          }
          break;
        case 'ready':
          dispatch(setModelReady(true));
          break;
        case 'text_embeddings_ready':
          // Кэшируем текстовые эмбеддинги description_en в Redux, чтобы не пересчитывать повторно
          dispatch(cacheTextEmbeddings(data as Record<number, number[]>));
          break;
        case 'image_embedding_ready':
          dispatch(setImageEmbedding(data as number[]));
          break;
        case 'error':
          dispatch(setSearchError(String(data)));
          break;
      }
    };

    worker.postMessage({ type: 'init' });
    return () => {
      worker.terminate();
    };
  }, [dispatch]);

  // Вычисляем эмбеддинги description_en только для отсутствующих в Redux карточек текущей страницы
  useEffect(() => {
    const fresh = currentPageCameras.filter(
      (cam) =>
        Boolean(cam.description_en) &&
        !textEmbeddings[cam.id] &&
        !requestedRef.current.has(cam.id)
    );
    if (fresh.length === 0) return;

    fresh.forEach((cam) => requestedRef.current.add(cam.id));
    workerRef.current?.postMessage({
      type: 'texts',
      data: fresh.map((cam) => ({ id: cam.id, description_en: cam.description_en })),
    });
  }, [currentPageCameras, textEmbeddings]);

  // Мультимодальный поиск ограничен карточками текущей страницы пагинации
  const items = useMemo<ProcessedCamera[]>(() => {
    if (!imageEmbedding) {
      return currentPageCameras.map((cam) => ({ ...cam, score: 0 }));
    }
    return currentPageCameras
      .filter((cam) => Boolean(textEmbeddings[cam.id]))
      .map((cam) => ({
        ...cam,
        score: cosineSimilarity(imageEmbedding, textEmbeddings[cam.id]),
      }))
      .filter((cam) => cam.score >= SIMILARITY_THRESHOLD)
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP_K);
  }, [currentPageCameras, textEmbeddings, imageEmbedding]);

  const searchByImage = (file: File) => {
    dispatch(setSearchError(null));
    workerRef.current?.postMessage({ type: 'image', data: file });
  };

  const resetSearch = () => {
    dispatch(clearImageSearch());
  };

  return {
    items,
    ready,
    progress,
    error,
    isSearching: imageEmbedding !== null,
    searchByImage,
    resetSearch,
  };
};
