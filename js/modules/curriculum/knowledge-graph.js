/**
 * StatLens Knowledge Graph (Objective DAG) & Deterministic Adaptive Engine (V8 — Section 7.9)
 * - Xây trực tiếp từ canonical CHAPTER_PLANS (không nhân bản dữ liệu).
 * - Thuần hàm (pure): không tự ghi điểm, không tự nâng reviewStage, không thay đổi legacy unlock 2/3.
 * - Minh bạch: luôn giải thích "Vì sao gợi ý bước này?" dựa trên bằng chứng thực tế.
 */
import { CHAPTER_PLANS } from './registry.js';
import { reviewHref } from './review.js';
import { getDueReviewQueue, normalizeLensState, toLocalDateKey } from '../../api.js';

export const ADAPTIVE_POLICY_VERSION = 'v8-salc-rule-1';

/** Xây dựng Objective Knowledge Graph DAG từ 8 chương (42 micro-lessons). */
export function buildKnowledgeGraph(plans = CHAPTER_PLANS) {
  const nodes = new Map();
  const edges = [];
  const orderedIds = [];

  Array.from({ length: 8 }, (_, k) => k + 1).forEach((ch) => {
    const plan = plans[ch];
    if (!plan) return;
    (plan.lessons || []).forEach((lesson) => {
      const id = lesson.objectiveId;
      if (!id) return;
      nodes.set(id, {
        objectiveId: id,
        lessonId: lesson.id,
        code: lesson.code,
        chapterId: ch,
        title: lesson.title,
        objectiveText: lesson.objectiveText,
        prerequisiteIds: Array.isArray(lesson.prerequisiteIds) ? [...lesson.prerequisiteIds] : [],
        estimatedMinutes: Number(lesson.durationMin) || 10,
        core: true
      });
      orderedIds.push(id);
    });
  });

  nodes.forEach((node) => {
    node.prerequisiteIds.forEach((preId) => {
      edges.push({ from: preId, to: node.objectiveId, kind: 'prerequisite' });
    });
  });

  return { nodes, edges, orderedIds };
}

/** Kiểm định tính toàn vẹn DAG: ID duy nhất, không tham chiếu đích rỗng, không chu trình, trả về thứ tự topo. */
export function validateKnowledgeGraph(graph = buildKnowledgeGraph()) {
  const errors = [];
  const { nodes, edges } = graph;
  const seenEdge = new Set();

  edges.forEach((e) => {
    if (!nodes.has(e.from)) errors.push(`Thiếu node tiên quyết: ${e.from} -> ${e.to}`);
    if (!nodes.has(e.to)) errors.push(`Thiếu node đích: ${e.from} -> ${e.to}`);
    if (e.from === e.to) errors.push(`Tự lặp chu trình: ${e.from}`);
    const key = `${e.from}=>${e.to}`;
    if (seenEdge.has(key)) errors.push(`Cạnh trùng: ${key}`);
    seenEdge.add(key);
  });

  // Topological sort (Kahn) để phát hiện chu trình
  const inDeg = new Map();
  const adj = new Map();
  nodes.forEach((_, id) => { inDeg.set(id, 0); adj.set(id, []); });
  edges.forEach((e) => {
    if (nodes.has(e.from) && nodes.has(e.to)) {
      adj.get(e.from).push(e.to);
      inDeg.set(e.to, (inDeg.get(e.to) || 0) + 1);
    }
  });

  const queue = [];
  inDeg.forEach((deg, id) => { if (deg === 0) queue.push(id); });
  const topoOrder = [];
  const drainQueue = () => {
    if (!queue.length) return;
    const cur = queue.shift();
    topoOrder.push(cur);
    (adj.get(cur) || []).forEach((nxt) => {
      inDeg.set(nxt, inDeg.get(nxt) - 1);
      if (inDeg.get(nxt) === 0) queue.push(nxt);
    });
    drainQueue();
  };
  drainQueue();
  if (topoOrder.length !== nodes.size) {
    errors.push(`Phát hiện chu trình trong Knowledge Graph (đã duyệt ${topoOrder.length}/${nodes.size} nodes).`);
  }

  return { valid: errors.length === 0, errors, nodeCount: nodes.size, edgeCount: edges.length, topoOrder };
}

/** Tổng hợp trạng thái bằng chứng theo từng objectiveId (idempotent, không tạo score giả). */
export function deriveObjectiveStatuses(progress, graph = buildKnowledgeGraph()) {
  const lens = normalizeLensState(progress?.lens);
  const statuses = new Map();

  graph.nodes.forEach((node, objId) => {
    const sched = lens.schedules?.[objId] || null;
    const lessonRec = lens.lessons?.[node.lessonId]?.steps || {};
    const visited = Object.keys(lessonRec).length > 0;
    const objAttempts = lens.attempts.filter((a) => a.objectiveId === objId && a.schemaVersion >= 2);
    const hasIndependent = objAttempts.some((a) => a.isCorrect && a.wasIndependent && a.firstSubmission && !a.exposureBeforeSubmit);
    const hasTransfer = objAttempts.some((a) => a.isTransfer && a.isCorrect && a.wasIndependent && a.firstSubmission && !a.exposureBeforeSubmit);
    const hasGuided = objAttempts.some((a) => a.isCorrect && !a.wasIndependent);
    const hasFailure = objAttempts.some((a) => !a.isCorrect);

    let status = 'unassessed';
    if (sched?.status === 'retained') status = 'retained';
    else if (sched?.needsRepair) status = 'needsRepair';
    else if (hasTransfer) status = 'transfer';
    else if (hasIndependent) status = 'independent';
    else if (hasGuided) status = 'guided';
    else if (hasFailure) status = 'needsRepair';
    else if (visited) status = 'exposed';

    statuses.set(objId, {
      objectiveId: objId,
      lessonId: node.lessonId,
      chapterId: node.chapterId,
      status,
      schedule: sched,
      attemptCount: objAttempts.length
    });
  });
  return statuses;
}

/**
 * Rule-based Adaptive Recommender (thuần hàm, không mutate state, không tự chấm điểm).
 * Thứ tự ưu tiên V8 (mục 7.9.3):
 * 1. Bảo vệ activeAssessment (không gợi ý nội dung mục tiêu đang kiểm tra).
 * 2. Sửa lỗi (needsRepair) có bằng chứng tại đúng bài N + chuyển sang bài mới S.
 * 3. Ôn tập đến hạn / quá hạn theo scheduler D+1/3/7/14/30 trong ngân sách phút.
 * 4. Kiểm tra tiên quyết còn thiếu (nếu có bằng chứng cần củng cố) hoặc tiếp bài kế tiếp theo thứ tự topo trong chương đã mở.
 */
export function recommendNextActions({
  progress,
  graph = buildKnowledgeGraph(),
  asOfDate = new Date(),
  budgetMinutes = 15,
  activeAssessment = false,
  contextObjectiveId = ''
} = {}) {
  if (activeAssessment) {
    return [{
      actionId: 'guard-active-assessment',
      kind: 'neutral-guard',
      targetObjectiveId: contextObjectiveId || '',
      title: 'Đang trong bài đánh giá độc lập',
      reasonCode: 'ACTIVE_ASSESSMENT_GUARD',
      reasonText: 'Hệ thống tạm ẩn gợi ý lộ trình mục tiêu để bảo đảm tính độc lập của lần nộp này.',
      href: '',
      estimatedMinutes: 0,
      policyVersion: ADAPTIVE_POLICY_VERSION
    }];
  }

  const unlockedChapter = Number(progress?.unlockedChapter) || 1;
  const statuses = deriveObjectiveStatuses(progress, graph);
  const today = toLocalDateKey(asOfDate);
  const candidates = [];
  const seen = new Set();

  const pushUnique = (item) => {
    const key = `${item.kind}::${item.targetObjectiveId}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ ...item, policyVersion: ADAPTIVE_POLICY_VERSION });
  };

  // 1. Ưu tiên sửa lỗi & ôn đến hạn từ scheduler V6
  const dueList = getDueReviewQueue(progress, { now: asOfDate, limit: Infinity });
  dueList.forEach((sched) => {
    const node = graph.nodes.get(sched.objectiveId);
    if (!node || node.chapterId > unlockedChapter) return;
    if (sched.needsRepair) {
      pushUnique({
        actionId: `repair-${node.objectiveId}`,
        kind: 'repair',
        targetObjectiveId: node.objectiveId,
        lessonId: node.lessonId,
        chapterId: node.chapterId,
        title: `Củng cố Bài ${node.code}: ${node.title}`,
        reasonCode: 'REPAIR_FROM_EVIDENCE',
        reasonText: `Lần làm gần nhất ở Bài ${node.code} có dấu hiệu nhầm — xem lại đúng phần N rồi thử biến thể mới chưa thấy.`,
        href: `#curriculum/${node.chapterId}/lens/${node.lessonId}/N`,
        estimatedMinutes: 6,
        dueDate: sched.nextDueDate || today
      });
    } else {
      pushUnique({
        actionId: `review-${node.objectiveId}`,
        kind: 'due-review',
        targetObjectiveId: node.objectiveId,
        lessonId: node.lessonId,
        chapterId: node.chapterId,
        title: `Ôn truy hồi Bài ${node.code}: ${node.title}`,
        reasonCode: 'SPACED_REVIEW_DUE',
        reasonText: `Đến hạn ôn cách quãng (${sched.nextDueDate || today}) từ lần giải đúng độc lập trước đó.`,
        href: reviewHref({ id: node.lessonId, chapterId: node.chapterId }, progress?.lens),
        estimatedMinutes: 5,
        dueDate: sched.nextDueDate || today
      });
    }
  });

  // 2. Nếu có contextObjectiveId mà tiên quyết gần nhất đang needsRepair -> đề xuất củng cố tiên quyết trước
  if (contextObjectiveId && graph.nodes.has(contextObjectiveId)) {
    const ctxNode = graph.nodes.get(contextObjectiveId);
    ctxNode.prerequisiteIds.some((preId) => {
      const preSt = statuses.get(preId);
      const preNode = graph.nodes.get(preId);
      if (preNode && preSt?.status === 'needsRepair') {
        pushUnique({
          actionId: `prereq-${preNode.objectiveId}`,
          kind: 'prerequisite-refresh',
          targetObjectiveId: preNode.objectiveId,
          lessonId: preNode.lessonId,
          chapterId: preNode.chapterId,
          title: `Ôn tiên quyết Bài ${preNode.code}: ${preNode.title}`,
          reasonCode: 'MISSING_PREREQUISITE_EVIDENCE',
          reasonText: `Bài ${ctxNode.code} cần nền tảng từ Bài ${preNode.code} (hiện đang cần củng cố).`,
          href: `#curriculum/${preNode.chapterId}/lens/${preNode.lessonId}/N`,
          estimatedMinutes: 6,
          returnToObjectiveId: contextObjectiveId
        });
        return true;
      }
      return false;
    });
  }

  // 3. Tiếp tục bài kế tiếp chưa có minh chứng độc lập trong các chương đã mở
  graph.orderedIds.some((objId) => {
    const node = graph.nodes.get(objId);
    const st = statuses.get(objId);
    if (!node || node.chapterId > unlockedChapter) return false;
    if (st.status === 'unassessed' || st.status === 'exposed' || st.status === 'guided') {
      pushUnique({
        actionId: `continue-${node.objectiveId}`,
        kind: st.status === 'guided' ? 'fresh-independent' : 'continue',
        targetObjectiveId: node.objectiveId,
        lessonId: node.lessonId,
        chapterId: node.chapterId,
        title: `Học tiếp Bài ${node.code}: ${node.title}`,
        reasonCode: st.status === 'guided' ? 'NEEDS_INDEPENDENT_CHECK' : 'NEXT_IN_CURRICULUM',
        reasonText: st.status === 'guided'
          ? `Bạn đã làm đúng Bài ${node.code} khi có gợi ý — hãy thử biến thể mới độc lập để ghi nhận bằng chứng.`
          : `Bài kế tiếp theo lộ trình học hiểu sâu Chương ${node.chapterId} (chưa có minh chứng tự giải).`,
        href: `#curriculum/${node.chapterId}/lens/${node.lessonId}/${st.status === 'guided' ? 'S' : 'L'}`,
        estimatedMinutes: node.estimatedMinutes
      });
      return true;
    }
    return false;
  });

  // Lọc theo ngân sách thời gian (luôn giữ ít nhất 1 hành động đầu tiên khả thi)
  const cap = Math.max(5, Number(budgetMinutes) || 15);
  const selected = [];
  let used = 0;
  candidates.some((act) => {
    if (selected.length === 0 || used + act.estimatedMinutes <= cap) {
      selected.push(act);
      used += act.estimatedMinutes;
    }
    return selected.length >= 4;
  });
  return selected;
}
