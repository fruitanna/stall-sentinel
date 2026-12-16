// StallSentinel pure risk engine — zero dependencies, unit-testable without Forge.
// Deterministic and transparent: every point in the 0-100 score is explained.

const DAY_MS = 24 * 60 * 60 * 1000;

export function daysBetween(fromIso, now) {
  if (!fromIso) return null;
  const t = Date.parse(fromIso);
  if (Number.isNaN(t)) return null;
  return Math.floor((now.getTime() - t) / DAY_MS);
}

export function isBlocked(issue) {
  const links = issue?.fields?.issuelinks ?? [];
  // An inwardIssue on a "Blocks" link means another issue blocks this one.
  return links.some(
    (l) => /block/i.test(l?.type?.name ?? '') && l.inwardIssue
  );
}

export function blockerKeys(issue) {
  const links = issue?.fields?.issuelinks ?? [];
  return links
    .filter((l) => /block/i.test(l?.type?.name ?? '') && l.inwardIssue)
    .map((l) => l.inwardIssue.key)
    .filter(Boolean);
}

/**
 * Score one Jira issue. Returns { score, band, factors: [{points, reason}] }.
 * Done-category issues always score 0.
 */
export function scoreIssue(issue, { now = new Date(), staleDays = 7 } = {}) {
  const f = issue?.fields ?? {};
  const category = f.status?.statusCategory?.key; // 'new' | 'indeterminate' | 'done'
  if (category === 'done') return { score: 0, band: 'done', factors: [] };

  const factors = [];
  const add = (points, reason) => factors.push({ points, reason });

  // Due date pressure
  if (f.duedate) {
    const overdueBy = daysBetween(f.duedate, now);
    if (overdueBy > 0) {
      add(35 + Math.min(15, overdueBy), `overdue by ${overdueBy} day(s)`);
    } else if (overdueBy >= -2) {
      add(15, `due within ${Math.abs(overdueBy)} day(s)`);
    }
  } else if (category === 'indeterminate') {
    add(5, 'in progress with no due date');
  }

  // Staleness — no update for a while while still open
  const idle = daysBetween(f.updated, now);
  if (idle !== null && idle >= staleDays) {
    add(idle >= staleDays * 2 ? 30 : 20, `no update for ${idle} day(s)`);
  }

  // Ownership
  const priority = (f.priority?.name ?? '').toLowerCase();
  if (!f.assignee) {
    add(15, 'unassigned');
    if (priority === 'highest' || priority === 'high') {
      add(10, 'unassigned despite high priority');
    }
  }

  // Priority weight
  if (priority === 'highest') add(15, 'highest priority');
  else if (priority === 'high') add(10, 'high priority');

  // Blocked by linked issue(s)
  const blockers = blockerKeys(issue);
  if (blockers.length > 0) {
    add(20, `blocked by ${blockers.join(', ')}`);
  }

  const score = Math.min(100, factors.reduce((s, x) => s + x.points, 0));
  const band = score >= 60 ? 'critical' : score >= 35 ? 'at-risk' : score >= 15 ? 'watch' : 'healthy';
  return { score, band, factors };
}

export function summarizeIssue(issue, opts) {
  const f = issue?.fields ?? {};
  const { score, band, factors } = scoreIssue(issue, opts);
  return {
    key: issue.key,
    summary: f.summary ?? '(no summary)',
    status: f.status?.name ?? 'Unknown',
    priority: f.priority?.name ?? 'None',
    assignee: f.assignee?.displayName ?? 'Unassigned',
    dueDate: f.duedate ?? null,
    updated: f.updated ?? null,
    riskScore: score,
    band,
    factors: factors.map((x) => `+${x.points} ${x.reason}`),
  };
}

export function rankIssues(issues, opts) {
  return issues
    .map((i) => summarizeIssue(i, opts))
    .filter((i) => i.band !== 'done')
    .sort((a, b) => b.riskScore - a.riskScore);
}

/** Workload concentration across open issues. */
export function workload(issues) {
  const byAssignee = new Map();
  let unassigned = 0;
  let wipTotal = 0;
  for (const issue of issues) {
    const f = issue?.fields ?? {};
    if (f.status?.statusCategory?.key === 'done') continue;
    const name = f.assignee?.displayName;
    if (!name) { unassigned += 1; continue; }
    const row = byAssignee.get(name) ?? { assignee: name, open: 0, inProgress: 0, highPriority: 0 };
    row.open += 1;
    if (f.status?.statusCategory?.key === 'indeterminate') { row.inProgress += 1; wipTotal += 1; }
    const p = (f.priority?.name ?? '').toLowerCase();
    if (p === 'highest' || p === 'high') row.highPriority += 1;
    byAssignee.set(name, row);
  }
  const rows = [...byAssignee.values()].sort((a, b) => b.open - a.open);
  const assigned = rows.reduce((s, r) => s + r.open, 0);
  const topShare = assigned > 0 && rows.length > 0
    ? Math.round((rows[0].open / assigned) * 100)
    : 0;
  return { rows, unassigned, assigned, wipTotal, topSharePercent: topShare };
}

/** Draft a mitigation comment + next actions. Never writes to Jira. */
export function mitigationDraft(issue, opts) {
  const s = summarizeIssue(issue, opts);
  const actions = [];
  const text = s.factors.join('; ');
  if (/blocked by/.test(text)) actions.push('Chase the blocking issue owner or re-sequence the work around it.');
  if (/overdue/.test(text)) actions.push('Re-plan the due date explicitly or split the issue so part can ship.');
  if (/no update/.test(text)) actions.push('Ask the assignee for a status update today; if stuck, pair or reassign.');
  if (/unassigned/.test(text)) actions.push('Assign an owner before the next standup.');
  if (/no due date/.test(text)) actions.push('Set a due date so slippage becomes visible early.');
  if (actions.length === 0) actions.push('No action needed; keep monitoring.');

  const comment =
    `Hi ${s.assignee === 'Unassigned' ? 'team' : s.assignee}, StallSentinel flagged ${s.key} ` +
    `("${s.summary}") at risk ${s.riskScore}/100 (${s.band}): ${s.factors.join('; ') || 'no risk factors'}. ` +
    `Could you post a quick update on status, blockers, and whether the due date still holds?`;
  const escalationText =
    `⚠ ${s.key} "${s.summary}" is ${s.band} (${s.riskScore}/100): ` +
    `${s.factors.join('; ') || 'no risk factors'}. ` +
    `Owner: ${s.assignee}. Next: ${actions[0]}`;
  return { ...s, suggestedActions: actions, draftComment: comment, escalationText };
}
