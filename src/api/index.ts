import axios from 'axios';
import { Api } from './Api';
import { dest_api, target_tauri } from '../target_config';

/**
 * Типизированный API-клиент, сгенерированный из Swagger/OpenAPI.
 * В веб-режиме запросы идут через прокси Vite ('/'), в Tauri — через единый HTTPS-прокси Vite.
 */
export const api = new Api({
  baseURL: dest_api || '/',
  withCredentials: !target_tauri,
  timeout: 5000,
});

/**
 * Прямой инстанс Axios для запросов авторизации/деавторизации.
 */
export const authAxios = axios.create({
  baseURL: dest_api || '/',
  withCredentials: !target_tauri,
  timeout: 5000,
});
