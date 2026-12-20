import { CameraResponse } from '../api/Api';
import { dest_api, dest_img, target_tauri } from '../target_config';
import { CameraModel, CameraStatus } from './types';

export const resolveMediaUrl = (url?: string | null): string => {
  if (!url) return '';
  if (url.startsWith('/media/')) {
    return target_tauri ? `${dest_img}${url}` : url;
  }
  if (url.startsWith('/')) {
    return target_tauri ? `${dest_api}${url}` : url;
  }
  if (target_tauri) {
    try {
      const parsed = new URL(url);
      if (parsed.port === '8000' || parsed.port === '9000') {
        return `${dest_img}${parsed.pathname}${parsed.search}`;
      }
    } catch {
      return url;
    }
  }
  return url;
};

export function mapApiCamera(c: CameraResponse): CameraModel {
  return {
    id: c.id,
    model_name: c.model_name,
    description: c.description ?? '',
    description_en: c.description_en ?? '',
    power: c.power ?? 0,
    resolution: c.resolution ?? 'Full HD',
    is_outdoor: false,
    status: (c.status as CameraStatus) || 'published',
    image_url: resolveMediaUrl(c.image_url),
    video_url: resolveMediaUrl(c.video_url),
    likes_count: c.likes_count ?? 0,
    creator_id: c.creator_id,
    is_creator: c.is_creator ?? 0,
    is_liked: c.is_liked ?? 0,
  };
}
