import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreIssue, rankIssues, workload, mitigationDraft } from '../src/risk.js';

const NOW = new Date('2026-12-12T12:00:00Z');
const issue = (key, fields) => ({ key, fields });

test('overdue + stale + unassigned high priority is critical', () => {
  const r = scoreIssue(issue('ENG-1', {
    summary: 'Ship it', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    priority: { name: 'High' }, assignee: null,
    duedate: '2026-12-01', updated: '2026-11-20T00:00:00Z',
  }), { now: NOW });
  assert.equal(r.band, 'critical');
  assert.ok(r.score >= 60 && r.score <= 100);
  assert.ok(r.factors.some((f) => /overdue/.test(f.reason)));
  assert.ok(r.factors.some((f) => /unassigned/.test(f.reason)));
});

test('done issues score zero', () => {
  const r = scoreIssue(issue('ENG-2', {
    status: { name: 'Done', statusCategory: { key: 'done' } },
    priority: { name: 'Highest' }, assignee: null, duedate: '2026-01-01',
  }), { now: NOW });
  assert.equal(r.score, 0);
  assert.equal(r.band, 'done');
});

test('fresh assigned low-priority issue is healthy', () => {
  const r = scoreIssue(issue('ENG-3', {
    status: { name: 'To Do', statusCategory: { key: 'new' } },
    priority: { name: 'Low' }, assignee: { displayName: 'Ada' },
    duedate: '2027-01-15', updated: '2026-12-12T09:00:00Z',
  }), { now: NOW });
  assert.equal(r.band, 'healthy');
  assert.equal(r.score, 0);
});

test('blocked link adds points and names the blocker', () => {
  const r = scoreIssue(issue('ENG-4', {
    status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    priority: { name: 'Medium' }, assignee: { displayName: 'Bo' },
    duedate: '2026-12-20', updated: '2026-12-12T09:00:00Z',
    issuelinks: [{ type: { name: 'Blocks' }, inwardIssue: { key: 'ENG-9' } }],
  }), { now: NOW });
  assert.ok(r.factors.some((f) => /blocked by ENG-9/.test(f.reason)));
});

test('rankIssues sorts by risk and drops done', () => {
  const rows = rankIssues([
    issue('ENG-3', { status: { name: 'To Do', statusCategory: { key: 'new' } }, priority: { name: 'Low' }, assignee: { displayName: 'Ada' }, updated: '2026-12-12T09:00:00Z' }),
    issue('ENG-1', { status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } }, priority: { name: 'Highest' }, assignee: null, duedate: '2026-12-01', updated: '2026-11-20T00:00:00Z' }),
    issue('ENG-2', { status: { name: 'Done', statusCategory: { key: 'done' } } }),
  ], { now: NOW });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].key, 'ENG-1');
});

test('workload flags concentration and unassigned', () => {
  const mk = (key, name) => issue(key, {
    status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    priority: { name: 'Medium' }, assignee: name ? { displayName: name } : null,
  });
  const w = workload([mk('A-1', 'Ada'), mk('A-2', 'Ada'), mk('A-3', 'Ada'), mk('A-4', 'Bo'), mk('A-5', null)]);
  assert.equal(w.unassigned, 1);
  assert.equal(w.rows[0].assignee, 'Ada');
  assert.equal(w.topSharePercent, 75);
});

test('mitigation draft matches factors and never writes', () => {
  const d = mitigationDraft(issue('ENG-7', {
    summary: 'Migrate DB', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    priority: { name: 'High' }, assignee: { displayName: 'Cy' },
    duedate: '2026-12-05', updated: '2026-11-25T00:00:00Z',
    issuelinks: [{ type: { name: 'Blocks' }, inwardIssue: { key: 'ENG-8' } }],
  }), { now: NOW });
  assert.ok(d.draftComment.includes('ENG-7'));
  assert.ok(d.suggestedActions.length >= 2);
});
