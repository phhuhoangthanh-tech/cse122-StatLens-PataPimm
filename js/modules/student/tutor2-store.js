/**
 * StatLens AI Tutor 2.0 — Per-Account Conversation & Learning Memory Store (Module 7)
 * Tách dữ liệu tuyệt đối theo `userId` (`statlens_tutor2_<userId>`), không lẫn giữa các sinh viên.
 */

const MAX_THREADS = 15;
const MAX_MESSAGES_PER_THREAD = 60;
const MAX_SAVED = 30;

export const tutor2StorageKey = (userId) => `statlens_tutor2_${userId || 'guest'}`;

function makeEmptyStore() {
  return {
    version: 1,
    activeThreadId: null,
    threads: [],
    savedQuestions: [],
    studiedTopics: [],
    mistakeCounts: {}
  };
}

export function loadTutor2Store(userId, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return makeEmptyStore();
  try {
    const raw = storage.getItem(tutor2StorageKey(userId));
    if (!raw) return makeEmptyStore();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return makeEmptyStore();
    return {
      version: 1,
      activeThreadId: parsed.activeThreadId || null,
      threads: Array.isArray(parsed.threads) ? parsed.threads.slice(0, MAX_THREADS) : [],
      savedQuestions: Array.isArray(parsed.savedQuestions) ? parsed.savedQuestions.slice(0, MAX_SAVED) : [],
      studiedTopics: Array.isArray(parsed.studiedTopics) ? parsed.studiedTopics.slice(0, 20) : [],
      mistakeCounts: parsed.mistakeCounts && typeof parsed.mistakeCounts === 'object' ? parsed.mistakeCounts : {}
    };
  } catch {
    return makeEmptyStore();
  }
}

export function saveTutor2Store(userId, store, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage || !store) return;
  const trimmed = {
    ...store,
    threads: (store.threads || []).slice(0, MAX_THREADS).map((t) => ({
      ...t,
      messages: (t.messages || []).slice(-MAX_MESSAGES_PER_THREAD)
    })),
    savedQuestions: (store.savedQuestions || []).slice(0, MAX_SAVED),
    studiedTopics: (store.studiedTopics || []).slice(0, 20)
  };
  try {
    storage.setItem(tutor2StorageKey(userId), JSON.stringify(trimmed));
  } catch {
    // Hết dung lượng localStorage: giữ dữ liệu trong RAM để sinh viên vẫn học tiếp
  }
}

export function createThread(store, title = 'Hội thoại mới') {
  const id = `t2-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();
  const thread = {
    id,
    title,
    activeTopic: null,
    createdAt: now,
    updatedAt: now,
    messages: []
  };
  store.threads.unshift(thread);
  store.threads = store.threads.slice(0, MAX_THREADS);
  store.activeThreadId = id;
  return thread;
}

export function getActiveThread(store) {
  if (!store.threads.length) return createThread(store, 'Hội thoại mới');
  const found = store.threads.find((t) => t.id === store.activeThreadId);
  if (found) return found;
  store.activeThreadId = store.threads[0].id;
  return store.threads[0];
}

export function deleteThread(store, threadId) {
  store.threads = store.threads.filter((t) => t.id !== threadId);
  if (store.activeThreadId === threadId) {
    store.activeThreadId = store.threads[0]?.id || null;
  }
  return getActiveThread(store);
}

export function clearAllThreads(store) {
  store.threads = [];
  store.activeThreadId = null;
  return createThread(store, 'Hội thoại mới');
}

export function toggleSaveQuestion(store, question, topicLabel = '') {
  const clean = String(question || '').trim();
  if (!clean) return false;
  const idx = store.savedQuestions.findIndex((s) => s.question === clean);
  if (idx >= 0) {
    store.savedQuestions.splice(idx, 1);
    return false;
  }
  store.savedQuestions.unshift({
    id: `sq-${Date.now()}`,
    question: clean.slice(0, 220),
    topic: topicLabel || 'Xác suất Thống kê',
    savedAt: new Date().toLocaleDateString('vi-VN')
  });
  store.savedQuestions = store.savedQuestions.slice(0, MAX_SAVED);
  return true;
}

export function recordTopicStudied(store, topicLabel) {
  const clean = String(topicLabel || '').trim();
  if (!clean) return;
  store.studiedTopics = [clean, ...store.studiedTopics.filter((t) => t !== clean)].slice(0, 16);
}

/** Ghi nhận số lần sai liên tiếp trên 1 chủ đề luyện tập (Module 4). */
export function recordPracticeMistake(store, topicId, isCorrect) {
  if (!topicId) return 0;
  if (isCorrect) {
    store.mistakeCounts[topicId] = 0;
    return 0;
  }
  const next = (store.mistakeCounts[topicId] || 0) + 1;
  store.mistakeCounts[topicId] = next;
  return next;
}
