# Devpost submission — StallSentinel (Codegeist 2026)

Deadline: **2026-12-22 12:00 PT**. Fill every `TODO` before submitting.

## Project name
StallSentinel

## Tagline
Deterministic delivery-risk intelligence for Jira, Rovo and MCP agents —
find stalled, overdue and blocked work, with the reason for every score.

## Category
**Apps for Software Teams**

## Bonus prizes entered (declare all that apply on the form)
- **Best app with Atlassian MCP** — Forge app exposing an MCP server via the
  `rovo:mcp` module (5 tools), combined with an open-source `SKILL.md`.
- **Best Agents — Rovo/Assignable agents** — includes a `rovo:agent`
  ("Stall Sentinel") plus reusable `rovo:skill` + action modules other
  agents can invoke.
- (Not entered: Teamwork Graph, Marketplace — only add Marketplace if the
  listing/review ticket actually exists before the deadline.)

## Inspiration
Standups run on memory and optimism. The issues that slip are rarely the
ones anyone mentions: the high-priority ticket nobody owns, the "in
progress" card untouched for two weeks, the work blocked behind a link
nobody re-checks. AI agents can now act inside Jira — but only if someone
gives them structured, trustworthy risk context instead of raw issue dumps.

## What it does
StallSentinel is one Forge app with three surfaces over five read-only tools:

- `scan-project-risks` ranks a project's open issues by a transparent
  0–100 delivery-risk score.
- `standup-digest` summarises recent movement per assignee and flags
  in-progress work that has gone quiet for 48h+.
- `explain-issue-risk` breaks one issue's score down factor by factor.
- `workload-balance` shows open/WIP distribution and concentration risk.
- `draft-mitigation` turns a flag into action: a ready-to-post comment
  asking the owner for an update, next steps matched to the risk factors,
  and a standup/Slack escalation snippet. It drafts only — a human always
  reviews and posts.

The tools are exposed through `rovo:mcp` for Rovo Studio agents and
third-party MCP clients, packaged with a reusable `rovo:skill`
(SKILL.md), and bundled as a ready-made Rovo agent, "Stall Sentinel".

## How we built it
- Forge (`nodejs24.x`), `@forge/api`, Jira Cloud REST v3 enhanced search
  (`POST /rest/api/3/search/jql`).
- A zero-dependency deterministic risk engine (`src/risk.js`): overdue,
  staleness, ownership, priority and blocker signals, every point labelled.
  No LLM calls, so it is instant, free to run, and fully explainable —
  the agent does the reasoning, StallSentinel supplies grounded facts.
- Unit tests (`node --test`, 7 tests) cover scoring, ranking, workload
  concentration and mitigation drafting without needing a Jira site.

## Challenges
- `rovo:mcp` / `rovo:skill` are Preview modules; manifest details
  (`app.rovo` discovery metadata, name/tag/keyword limits) had to be
  verified against the live docs.
- Jira Cloud removed the classic `/search` endpoint in 2025; the app uses
  the enhanced `/search/jql` endpoint with explicit fields.
- Keeping the agent honest: tool descriptions and the SKILL.md force
  factor-level explanations and forbid claiming any write happened.

## Accomplishments
- Five composable MCP tools + skill + agent from one small codebase.
- Read-only by construction: one scope (`read:jira-work`), `asUser()`
  execution, validated JQL inputs.

## What we learned
MCP tools are a context API for agents: the description text is the UI.
Writing tool/skill instructions that make an agent cite issue keys and
risk factors mattered as much as the scoring code.

## What's next
Confluence context (cross-check issues against project docs), sprint-scope
scans, and a scheduled weekly risk digest — still read-only, still
explainable.

## Built with
Atlassian Forge, Rovo MCP (`rovo:mcp`), Rovo Skill (`rovo:skill`), Rovo
Agent (`rovo:agent`), Jira Cloud REST API, Node.js.

## Try it / installation (for judges)
- Installation link: TODO — paste the Forge sharing/installation link
  (production deploy → Developer Console → Distribution → Sharing).
- MCP endpoint: `https://mcp.atlassian.com/forge/b70df6f1-da1b-40f4-a322-cf155e6a0131`
  (site admin must enable the app's tools in Atlassian Administration →
  Apps → Sites → Connected apps for external MCP clients).
- Setup: install on Jira, approve the single `read:jira-work` scope, open
  **Ask Rovo**, choose the **Stall Sentinel** agent (or add the
  StallSentinel tools to your own agent), then ask:
  1. "What is at risk in project KAN?" (use any project key on your site)
  2. "Give me a standup digest for KAN."
  3. "Why is KAN-3 risky, and draft a nudge to its owner?"
- Source repo: https://github.com/fruitanna/stall-sentinel

## Demo video script (<5 min hard cap; judges may stop at 3:00 — front-load value)
Target runtime ~2:45. Public YouTube, English narration or captions.
Title: "StallSentinel — deterministic delivery-risk intelligence for Jira,
Rovo & MCP agents (Codegeist 2026)". Description: one-line pitch +
installation link + repo link + "Built for Atlassian Codegeist 2026".
Record on the seeded demo site (DEMO_SEED.md); move/comment one issue
right before recording so standup movement is non-empty. Narrate only
scores/factors actually on screen.

- **0:00–0:15 Hook + differentiator.** Screen: seeded KAN board.
  "Every team has work that's quietly slipping — the unowned
  high-priority ticket, the card blocked behind a link nobody re-checks.
  StallSentinel gives Jira, Rovo and any MCP client deterministic,
  zero-LLM delivery-risk scoring — one read-only scope."
- **0:15–0:45 Live payoff.** Stall Sentinel agent: "What is at risk in
  project KAN?" Show ranked list; zoom the top issue's factors.
  "Overdue, unassigned, highest priority — every point explained.
  Repeatable math, not LLM guesswork."
- **0:45–1:05 From flag to action.** "Why is KAN-1 risky? Draft a nudge."
  Show factor breakdown + draft comment + escalation snippet.
  "StallSentinel drafts; a human posts. It never writes to Jira."
- **1:05–1:35 Standup + workload.** "Standup digest for KAN" → movement
  by person. "Who's overloaded?" → concentration + 3 unassigned.
- **1:35–2:15 MCP + architecture proof.** Show Connected apps tool picker
  (or third-party MCP client if admin-enabled) with the 5 tools, then
  manifest `rovo:mcp` / `rovo:skill` / `rovo:agent` blocks.
  "One Forge app, three surfaces: MCP server, reusable skill, ready-made
  agent. Runs as the invoking user — an agent never sees an issue you
  couldn't open."
- **2:15–2:45 Close.** Back to board. "Install link and source are on the
  Devpost page. StallSentinel — ship with confidence, because nothing
  stalls silently."
