import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from 'react-redux';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Spinner from 'react-bootstrap/Spinner';
import { CameraCard } from '../components/CameraCard';
import { Pagination } from '../components/Pagination';
import { PowerFilter } from '../components/PowerFilter';
import { useCameraSearch } from '../hooks/useCameraSearch';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { RootState } from '../store';
import {
  DEFAULT_MAX_POWER,
  applyPowerFilter,
  deleteCamera,
  fetchCameras,
  resetPowerFilter,
  setCurrentPage,
  setSliderPower,
} from '../slices/camerasSlice';
import { target_tauri } from '../target_config';
import './CameraCatalogPage.css';

export const CameraCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const [searchParams, setSearchParams] = useSearchParams();

  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const { cameras, total, currentPage, limit, sliderPower, appliedPower, loading, actionLoading } =
    useAppSelector((state) => state.cameras);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    items: searchItems,
    ready: clipReady,
    progress: clipProgress,
    error: clipError,
    isSearching,
    searchByImage,
    resetSearch,
  } = useCameraSearch(cameras);

  const rawPower = searchParams.get('power');
  const parsedPower = rawPower !== null ? parseFloat(rawPower) : NaN;
  const urlPower = Number.isFinite(parsedPower) ? parsedPower : DEFAULT_MAX_POWER;

  const rawPage = searchParams.get('page');
  const parsedPage = rawPage !== null ? parseInt(rawPage, 10) : NaN;
  const urlPage = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const isRestoring = useRef(false);

  const clearPhotoQuery = () => {
    if (selectedImage) URL.revokeObjectURL(selectedImage);
    setSelectedImage(null);
    resetSearch();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Восстановление фильтра и страницы из Redux при возврате из Ленты на чистый /
  useEffect(() => {
    const saved = store.getState().cameras;
    const hasParams = searchParams.has('power') || searchParams.has('page');
    if (hasParams || (saved.appliedPower === DEFAULT_MAX_POWER && saved.currentPage === 1)) {
      return;
    }
    isRestoring.current = true;
    const nextParams: Record<string, string> = {};
    if (saved.appliedPower < DEFAULT_MAX_POWER) {
      nextParams.power = saved.appliedPower.toFixed(1);
    }
    if (saved.currentPage > 1) {
      nextParams.page = String(saved.currentPage);
    }
    setSearchParams(nextParams, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = 'Каталог камер - Расчет энергопотребления';
    if (isRestoring.current) {
      isRestoring.current = false;
      return;
    }
    dispatch(applyPowerFilter(urlPower));
    dispatch(setCurrentPage(urlPage));
    dispatch(fetchCameras({ powerMax: urlPower, page: urlPage }));
  }, [dispatch, urlPower, urlPage, isAuthenticated]);

  const handleCardClick = (id: number) => {
    navigate(`/cameras/feed/${id}`);
  };

  const handleDeleteCamera = (id: number) => {
    dispatch(deleteCamera(id));
  };

  const handleSearch = () => {
    clearPhotoQuery();
    dispatch(applyPowerFilter(sliderPower));
    if (sliderPower < DEFAULT_MAX_POWER) {
      setSearchParams({ power: sliderPower.toFixed(1), page: '1' });
    } else {
      setSearchParams({});
    }
  };

  const handleResetFilter = () => {
    clearPhotoQuery();
    dispatch(resetPowerFilter());
    setSearchParams({});
  };

  const handlePageChange = (nextPage: number) => {
    clearPhotoQuery();
    const nextParams: Record<string, string> = {};
    if (appliedPower < DEFAULT_MAX_POWER) {
      nextParams.power = appliedPower.toFixed(1);
    }
    if (nextPage > 1) {
      nextParams.page = String(nextPage);
    }
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (selectedImage) URL.revokeObjectURL(selectedImage);
      setSelectedImage(URL.createObjectURL(file));
      searchByImage(file);
    }
  };

  const displayedCameras = isSearching ? searchItems : cameras;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="camera-catalog-page">
      <header className="catalog-header">
        <h1 className="catalog-title">Каталог камер</h1>
        <PowerFilter
          maxPower={DEFAULT_MAX_POWER}
          currentValue={sliderPower}
          onChange={(val) => {
            dispatch(setSliderPower(val));
          }}
          onSearch={handleSearch}
          loading={loading || actionLoading}
        />

        <div className="clip-search-bar">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleImageUpload}
          />
          {selectedImage ? (
            <img src={selectedImage} alt="Поиск по фото" className="clip-preview-thumb" />
          ) : (
            <div className="clip-preview-placeholder">Фото</div>
          )}
          <div className="clip-actions-col">
            <div className="clip-buttons-row">
              <Button
                type="button"
                bsPrefix="clip-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={!clipReady || loading}
              >
                {clipReady ? 'Найти по фото (CLIP)' : 'Загрузка SigLIP...'}
              </Button>
              {selectedImage && (
                <Button type="button" bsPrefix="clip-clear-btn" onClick={clearPhotoQuery}>
                  Сброс
                </Button>
              )}
            </div>
            {!clipReady && (
              <ProgressBar
                now={clipProgress}
                label={`${Math.round(clipProgress)}%`}
                animated
                variant="danger"
                style={{ height: '14px', fontSize: '10px' }}
              />
            )}
          </div>
        </div>
        {clipError && (
          <Alert variant="danger" className="py-1 px-2 mb-0" style={{ fontSize: '12px' }}>
            {clipError}
          </Alert>
        )}
      </header>

      <main className="catalog-grid-scroll">
        {loading ? (
          <div className="catalog-empty-state">
            <Spinner animation="border" variant="danger" />
          </div>
        ) : displayedCameras.length === 0 ? (
          <div className="catalog-empty-state">
            <p>
              {isSearching
                ? 'Похожие модели камер на текущей странице не найдены'
                : `Нет камер с мощностью до ${appliedPower.toFixed(1)} Вт`}
            </p>
            <Button
              type="button"
              bsPrefix="btn-reset-empty"
              onClick={isSearching ? clearPhotoQuery : handleResetFilter}
              disabled={loading || actionLoading}
            >
              {isSearching ? 'Сбросить поиск по фото' : 'Сбросить фильтр'}
            </Button>
          </div>
        ) : (
          displayedCameras.map((camera) => (
            <CameraCard
              key={camera.id}
              camera={camera}
              onClick={handleCardClick}
              onDelete={handleDeleteCamera}
              showDelete={!target_tauri && isAuthenticated && camera.is_creator === 1}
              disabled={actionLoading}
              similarityScore={isSearching && 'score' in camera && typeof camera.score === 'number' ? camera.score : undefined}
            />
          ))
        )}
      </main>

      {!loading && totalPages > 1 && (
        <div className="catalog-pagination-wrap">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};
