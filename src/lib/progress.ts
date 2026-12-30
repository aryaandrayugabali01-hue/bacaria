import { api } from './api';
import type { SkillKey } from '../data/content';
const LOCAL_KEY = 'bacaria-progress-v1';
const QUEUE_KEY = 'bacaria-progress-queue-v1';
export type ProgressSnapshot = Partial<Record<SkillKey, number>>;

export function getLocalProgress(scope = 'guest'): ProgressSnapshot {
  try { return JSON.parse(localStorage.getItem(`${LOCAL_KEY}:${scope}`) || '{}') as ProgressSnapshot; }
  catch { return {}; }
}

export async function recordProgress(childId: string | null, skillKey: SkillKey, mastery: number, completed = 1, scope = childId || 'guest') {
  const current = getLocalProgress(scope);
  current[skillKey] = Math.min(100, Math.max(current[skillKey] || 0, mastery));
  localStorage.setItem(`${LOCAL_KEY}:${scope}`, JSON.stringify(current));
  if (!childId) return;
  try {
    await api.saveProgress({ childId, skillKey, mastery: current[skillKey] || mastery, completed });
  } catch {
    const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]') as Array<{ childId: string; skillKey: SkillKey; mastery: number; completed: number }>;
    queue.push({ childId, skillKey, mastery: current[skillKey] || mastery, completed });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-100)));
  }
}

export async function syncProgressQueue() {
  if (!navigator.onLine) return;
  const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]') as Array<{ childId: string; skillKey: SkillKey; mastery: number; completed: number }>;
  if (!queue.length) return;
  const pending = [] as typeof queue;
  for (const item of queue) {
    try { await api.saveProgress(item); } catch { pending.push(item); }
  }
  localStorage.setItem(QUEUE_KEY, JSON.stringify(pending));
}
