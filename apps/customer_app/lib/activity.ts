import { api } from './api';

export interface Activity { kind: 'order' | 'rental' | 'sos'; id: string; title: string; status_label: string; at: string; total_paise?: number }
export const getActivity = (kind?: Activity['kind'], cursor?: string, limit = 20) =>
  api.get<{ items: Activity[]; next_cursor: string | null }>(
    `/api/v1/me/activity?limit=${limit}${kind ? `&kind=${kind}` : ''}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);

const OVER = ['Delivered', 'Cancelled', 'Failed', 'Closed', 'Settled', 'Cannot deliver'];
export const isOver = (a: Activity) => OVER.includes(a.status_label);
