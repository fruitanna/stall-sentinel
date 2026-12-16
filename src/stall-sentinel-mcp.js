// StallSentinel Forge handlers — exposed as MCP tools via rovo:mcp,
// reused by the rovo:skill and rovo:agent modules. All read-only.
// Runs asUser(): an agent can only see issues the invoking user can see.
import api, { route } from '@forge/api';
import { rankIssues, summarizeIssue, workload, mitigationDraft } from './risk.js';

const FIELDS = [
  'summary', 'status', 'priority', 'assignee', 'duedate',
  'updated', 'created', 'issuelinks', 'labels', 'issuetype',
];

function cleanProjectKey(raw) {
  const key = String(raw ?? '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,30}$/.test(key)) {
    throw new Error(`Invalid project key "${raw}". Expected something like KAN or ENG.`);
  }
  return key;
}

function cleanIssueKey(raw) {
  const key = String(raw ?? '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,30}-\d+$/.test(key)) {
    throw new Error(`Invalid issue key "${raw}". Expected something like KAN-3.`);
  }
  return key;
}

function clampNumber(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

// Jira Cloud enhanced search: POST /rest/api/3/search/jql
// (the old /rest/api/3/search endpoint was removed from Cloud in 2025).
// Pages through nextPageToken up to a hard cap so large backlogs are
// covered without unbounded runtime. Returns { issues, capped }.
async function searchJql(jql, maxResults = 300) {
  const issues = [];
  let nextPageToken;
  while (issues.length < maxResults) {
    const body = { jql, fields: FIELDS, maxResults: Math.min(100, maxResults - issues.length) };
    if (nextPageToken) body.nextPageToken = nextPageToken;
    const response = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Jira search failed (${response.status}): ${text.slice(0, 300)}`);
    }
    const data = await response.json();
    issues.push(...(data.issues ?? []));
    nextPageToken = data.nextPageToken;
    if (!nextPageToken || data.isLast) break;
  }
  return { issues, capped: Boolean(nextPageToken) && issues.length >= maxResults };
}

async function fetchIssue(issueKey) {
  const fields = FIELDS.join(',');
  const response = await api
    .asUser()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=${fields}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Could not fetch ${issueKey} (status ${response.status}).`);
  }
  return response.json();
}

function formatRanked(rows) {
  if (rows.length === 0) return 'No open issues matched.';
  return rows
    .map(
      (r) =>
        `${r.key} [${r.riskScore}/100 ${r.band}] "${r.summary}" — ${r.status}, ` +
        `${r.priority} priority, ${r.assignee}` +
        (r.dueDate ? `, due ${r.dueDate}` : '') +
        (r.factors.length ? `\n  factors: ${r.factors.join('; ')}` : '')
    )
    .join('\n');
}

export async function scanProjectRisks(payload) {
  const projectKey = cleanProjectKey(payload?.projectKey);
  const staleDays = clampNumber(payload?.staleDays, 7, 1, 90);
  const limit = clampNumber(payload?.limit, 10, 1, 25);
  const { issues, capped } = await searchJql(
    `project = ${projectKey} AND statusCategory != Done ORDER BY updated ASC`
  );
  const ranked = rankIssues(issues, { staleDays });
  const counts = { critical: 0, 'at-risk': 0, watch: 0, healthy: 0 };
  for (const r of ranked) counts[r.band] = (counts[r.band] ?? 0) + 1;
  return (
    `StallSentinel risk scan for ${projectKey}: ${ranked.length} open issue(s) — ` +
    `${counts.critical} critical, ${counts['at-risk']} at-risk, ${counts.watch} watch, ${counts.healthy} healthy ` +
    `(stale threshold ${staleDays}d${capped ? `; scanned first ${issues.length} open issues, oldest-updated first` : ''}).\n\nTop ${Math.min(limit, ranked.length)} by risk:\n` +
    formatRanked(ranked.slice(0, limit))
  );
}

export async function standupDigest(payload) {
  const projectKey = cleanProjectKey(payload?.projectKey);
  const hours = clampNumber(payload?.hours, 24, 1, 336);
  const [{ issues: recent }, { issues: quietWip }] = await Promise.all([
    searchJql(
      `project = ${projectKey} AND updated >= -${hours}h ORDER BY updated DESC`,
      50
    ),
    searchJql(
      `project = ${projectKey} AND statusCategory = "In Progress" AND updated < -48h ORDER BY updated ASC`,
      25
    ),
  ]);

  const byAssignee = new Map();
  for (const issue of recent) {
    const name = issue.fields?.assignee?.displayName ?? 'Unassigned';
    const list = byAssignee.get(name) ?? [];
    list.push(`${issue.key} "${issue.fields?.summary ?? ''}" (${issue.fields?.status?.name ?? '?'})`);
    byAssignee.set(name, list);
  }
  const movement = [...byAssignee.entries()]
    .map(([name, items]) => `${name}:\n  - ${items.join('\n  - ')}`)
    .join('\n');

  const quiet = rankIssues(quietWip, { staleDays: 2 }).slice(0, 10);
  return (
    `Standup digest for ${projectKey} (last ${hours}h): ${recent.length} issue(s) updated.\n\n` +
    (movement || 'No movement in the window.') +
    `\n\nIn progress but quiet for 48h+: ${quietWip.length} issue(s).\n` +
    (quiet.length ? formatRanked(quiet) : 'None — all in-progress work moved recently.')
  );
}

export async function explainIssueRisk(payload) {
  const issueKey = cleanIssueKey(payload?.issueKey);
  const issue = await fetchIssue(issueKey);
  if (!issue) return `Issue ${issueKey} was not found, or you do not have access to it.`;
  const s = summarizeIssue(issue, {});
  return (
    `${s.key} "${s.summary}" — risk ${s.riskScore}/100 (${s.band}).\n` +
    `Status: ${s.status}; priority: ${s.priority}; assignee: ${s.assignee}; ` +
    `due: ${s.dueDate ?? 'not set'}; last updated: ${s.updated ?? 'unknown'}.\n` +
    (s.factors.length
      ? `Risk factors: ${s.factors.join('; ')}.`
      : 'No risk factors detected.')
  );
}

export async function workloadBalance(payload) {
  const projectKey = cleanProjectKey(payload?.projectKey);
  const { issues } = await searchJql(
    `project = ${projectKey} AND statusCategory != Done ORDER BY updated DESC`
  );
  const w = workload(issues);
  const lines = w.rows.map(
    (r) => `${r.assignee}: ${r.open} open (${r.inProgress} in progress, ${r.highPriority} high priority)`
  );
  const flag =
    w.topSharePercent >= 50 && w.rows.length > 1
      ? `\n⚠ Concentration risk: ${w.rows[0].assignee} holds ${w.topSharePercent}% of assigned open work.`
      : '';
  return (
    `Workload balance for ${projectKey}: ${w.assigned} assigned open issue(s), ` +
    `${w.unassigned} unassigned, ${w.wipTotal} in progress.\n` +
    (lines.join('\n') || 'No assigned open work.') +
    flag
  );
}

export async function draftMitigation(payload) {
  const issueKey = cleanIssueKey(payload?.issueKey);
  const issue = await fetchIssue(issueKey);
  if (!issue) return `Issue ${issueKey} was not found, or you do not have access to it.`;
  const d = mitigationDraft(issue, {});
  return (
    `${d.key} risk ${d.riskScore}/100 (${d.band}). Factors: ${d.factors.join('; ') || 'none'}.\n\n` +
    `Suggested next actions:\n- ${d.suggestedActions.join('\n- ')}\n\n` +
    `Draft comment (review before posting — StallSentinel never writes to Jira):\n"${d.draftComment}"\n\n` +
    `Standup/Slack escalation snippet:\n"${d.escalationText}"`
  );
}
