export type ParentUser = { id: string; email: string; displayName: string; role: 'parent' | 'admin' };
export type ChildProfile = { id: string; nickname: string; avatar: string; ageBand?: string | null; createdAt?: string };
const API = '/api';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const payload = await response.json().catch(() => ({})) as { data?: T; error?: string };
  if (!response.ok) throw new Error(payload.error || `Permintaan gagal (${response.status})`);
  return (payload.data ?? payload) as T;
}

export const api = {
  health: () => request<{ status: string; database: string }>('/health'),
  audioClips: () => request<Record<string, string>>('/audio'),
  me: () => request<{ user: ParentUser; children: ChildProfile[] }>('/auth/me'),
  register: (input: { email: string; password: string; displayName: string; parentConsent: boolean }) => request<{ user: ParentUser }>('/auth/register', { method: 'POST', body: JSON.stringify(input) }),
  login: (input: { email: string; password: string }) => request<{ user: ParentUser }>('/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  children: () => request<ChildProfile[]>('/children'),
  addChild: (input: { nickname: string; avatar: string; ageBand?: string }) => request<ChildProfile>('/children', { method: 'POST', body: JSON.stringify(input) }),
  saveProgress: (input: { childId: string; skillKey: string; mastery: number; completed?: number }) => request('/progress', { method: 'POST', body: JSON.stringify(input) }),
  saveWritingAttempt: (input: { childId: string; target: string; score: number; strokes: number[][][] }) => request('/writing-attempts', { method: 'POST', body: JSON.stringify(input) }),
  progress: (childId: string) => request<Array<{ skillKey: string; mastery: number; completed: number }>>(`/progress?childId=${encodeURIComponent(childId)}`),
  adminLessons: () => request<Array<{ id: string; title: string; pillar: string; level: number; status: string }>>('/admin/lessons'),
  createLesson: (input: { title: string; pillar: string; level: number; status: string }) => request('/admin/lessons', { method: 'POST', body: JSON.stringify(input) }),
};
