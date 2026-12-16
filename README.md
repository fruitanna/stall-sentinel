# StallSentinel

**Deterministic delivery-risk intelligence for Jira, Rovo and MCP agents.**

Built for **Atlassian Codegeist 2026** — Category: *Apps for Software Teams*;
Bonus: *Best app with Atlassian MCP* (and *Best Agents — Rovo*).

Dashboards tell you what happened. StallSentinel gives an AI agent the
structured, explainable risk context it needs to act *before* work slips:
which issues are overdue, stale, unassigned, or blocked — and exactly why,
point by point.

## What it exposes

One Forge app, three surfaces over the same five read-only tools:

| Tool | What it does |
|---|---|
| `scan-project-risks` | Rank a project's open issues by a transparent 0–100 risk score |
| `standup-digest` | Recent movement grouped by assignee + in-progress work gone quiet |
| `explain-issue-risk` | Factor-by-factor explanation of one issue's score |
| `workload-balance` | Open/WIP distribution, concentration risk, unassigned count |
| `draft-mitigation` | Ready-to-post nudge comment + next actions (draft only, never writes) |

- **`rovo:mcp`** — the tools are exposed as an MCP server
  (`https://mcp.atlassian.com/forge/<appId>`) for Rovo Studio custom agents
  and third-party MCP clients (Claude, Cursor, …) once a site admin enables
  external exposure.
- **`rovo:skill`** — `skills/stall-sentinel/SKILL.md` teaches any agent when
  to call which tool and how to present scores with their factors.
- **`rovo:agent`** — "Stall Sentinel", a ready-made Rovo agent using the skill.

## The risk model (deterministic, no LLM cost)

Every point is explained in the output:

- Overdue: +35, plus +1/day overdue (cap +15); due within 2 days: +15
- No update for ≥7 days (configurable): +20; ≥14 days: +30
- Unassigned: +15 (another +10 if high priority)
- Highest priority: +15; High: +10
- Blocked by a linked issue: +20 (blockers named)
- In progress with no due date: +5
- Done issues always score 0. Bands: ≥60 critical, ≥35 at-risk, ≥15 watch.

## Safety

- **Read-only.** Single scope: `read:jira-work`. `draft-mitigation` only
  drafts text; a human reviews and posts it.
- **Runs as the invoking user** (`api.asUser()`), so an agent can never see
  an issue the user couldn't open themselves.
- Inputs are validated (project/issue key patterns) before they reach JQL.

## Develop / deploy

Prereqs: Node.js 20+, Forge CLI ≥13.3.0 (`npm install -g @forge/cli`),
an Atlassian account, and a Jira site with Rovo activated
(Codegeist provides a free pre-configured developer site for 90 days).

```bash
npm install
npm test                 # pure risk-engine unit tests (7 tests, no Forge needed)

forge login              # Atlassian email + API token
forge register           # once: mints app.id into manifest.yml
forge site provision     # free 90-day demo site with Rovo Enterprise
forge deploy             # development environment
forge install --demo-site       # Jira on the demo site, confirm read:jira-work
forge deploy -e production      # for the judges' installation link
```

Then in Jira: Rovo Chat → Browse Agents → **Stall Sentinel → Enable**
(the agent is hidden until enabled), or **Ask Rovo → Create agent →
Add tools → Connected apps → StallSentinel**, and ask
*"What is at risk in project KAN?"*

For third-party MCP clients: a site/org admin enables the app's tools under
**Atlassian Administration → Apps → Sites → Connected apps**, then add
`https://mcp.atlassian.com/forge/<appId>` to the client's remote MCP config.

## Layout

```
manifest.yml                  rovo:mcp + rovo:skill + rovo:agent + actions
src/stall-sentinel-mcp.js     Forge handlers (Jira REST via @forge/api)
src/risk.js                   pure deterministic risk engine (zero deps)
skills/stall-sentinel/        SKILL.md agent instructions
test/risk.test.js             node:test unit tests for the engine
DEVPOST_SUBMISSION.md         submission copy + video script
WORKLOG.md                    build log, evidence, open items
DEPLOY_RUNBOOK.md             step-by-step deploy/submit runbook
DEMO_SEED.md                  exact demo project to seed for video
```
