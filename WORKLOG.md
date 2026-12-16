# WORKLOG — Codegeist 2026 / StallSentinel

Deadline: 2026-12-22 12:00 PT (= 15:00 EST). Started 2026-12-12.

## Checklist
- [x] Read scan report A1 (~/workspace/scan-20261212-r20/B_hackathon.md)
- [x] Verify Forge `rovo:mcp` manifest format from official docs
- [x] Verify `rovo:skill` + `app.rovo` metadata format from official docs
- [x] Gemini independent review of the concept; adopt/reject with reasons
- [x] Build app: manifest.yml, src handlers, pure risk engine, SKILL.md
- [x] Unit tests for risk engine (7/7 PASS, `npm test`)
- [x] README + DEVPOST_SUBMISSION.md (category, bonus declaration, video script)
- [ ] Register Devpost + join Codegeist 2026 (browser — main agent)
- [ ] Atlassian account + free developer site (browser — main agent)
- [ ] Install Forge CLI, `forge login`, `forge register` (mints app.id; NOT forge create)
- [ ] `npm install`, `forge deploy`, `forge install --demo-site` (or site URL)
- [ ] Seed demo project per DEMO_SEED.md (10 issues, KAN)
- [ ] Test all 5 tools in Rovo Studio agent; screenshot evidence
- [ ] `forge deploy -e production` + create installation (sharing) link
- [ ] Push public GitHub repo; fill TODOs in DEVPOST_SUBMISSION.md
- [ ] Record <5 min public YouTube demo (script ready)
- [ ] Submit on Devpost before 2026-12-22 12:00 PT; verify confirmation

## Tool evidence (per tool-cooperation rule)
- browser.search + browser.open (official Atlassian docs, crawled
  2026-12-13): `rovo:mcp` module reference (key/name≤30/tools≤50),
  "Read Jira issues with a Rovo MCP tool" tutorial (action/function/
  permissions/app structure, `read:jira-work`, asUser pattern, handler
  naming), `rovo:skill` reference (source.dir, dependencies.tools,
  SKILL.md frontmatter rules), manifest reference (`app.rovo` tag≤8,
  description≤100, keywords combined≤50; enforced from 2027-01-05).
- browser.search (Devpost official pages): categories, bonus definitions
  (MCP = Forge app exposing MCP server via rovo:mcp, may combine skill.md;
  Agents = rovo:agent/agentConnector or reusable skill+action), submission
  requirements (installation link, <5 min public YouTube), free 90-day
  pre-configured developer site, `forge site provision`,
  `forge install --demo-site`, Node 20+, Forge CLI install.
- browser.search (Jira REST): Cloud classic `/rest/api/3/search` removed
  2025 (410 Gone); use `POST /rest/api/3/search/jql` with explicit fields,
  nextPageToken paging, no total. Code follows this.
- Gemini (gemini-3.1-flash-lite via vault wrapper) independent critique:
  "risk scanner is saturated / passive dashboard trap / arbitrary score /
  no Confluence". Adopted: added 5th tool `draft-mitigation` (actionable
  draft, still no writes), repositioned from "scanner" to "delivery-risk
  context layer for agents", renamed FlowDoctor → StallSentinel.
  Rejected for now: Confluence bridge (extra scopes + install friction +
  demo risk inside 9 days; listed as future work), natural-language JQL
  builder (agent already does NL→tool-arg mapping; low judge value).
- Competitor sighting during search: release-gate/blocker-chain Forge MCP
  apps already published (dev.to/glama) — avoided that exact positioning.
- Local verification: `npm test` 7/7 PASS; manifest YAML parses; module
  list = rovo:mcp/rovo:skill/rovo:agent/action/function; app.rovo lengths
  tag 8 / description 67 / keywords 24 (all within official limits).

## Design decisions
- Read-only, single scope `read:jira-work`, `asUser()` — lowest install
  friction for judges, no write-risk, no LLM/Forge-LLM cost (zero-cost rule).
- Deterministic scoring with labelled factors — explainable in the video
  and immune to "the AI made it up" judging doubts.
- Triple surface (MCP + skill + agent) from one codebase = eligible for
  two $1,500×6 bonus tracks plus the Software Teams category.

## UNVERIFIED / risks
- App has NOT been deployed: no Atlassian account/site yet, Forge CLI not
  installed in this VM, manifest app.id is a placeholder. Handler naming
  follows the official tutorial (`stall-sentinel-mcp.<export>`); if the
  current CLI expects `src/...` handler paths, `forge deploy` will say so
  — fix then.
- `@forge/api` version pinned `^8.0.0` from secondary sources; confirm at
  `npm install` time (tutorial just says `npm install @forge/api`).
- Whether Devpost form allows declaring two bonus tracks on one entry —
  check on the submission form; if only one, pick Best MCP App.
- Rovo must be activated on the test site for tools to appear; the
  Codegeist developer site ships Rovo Enterprise per Devpost resources.
- External MCP exposure needs site-admin enablement; judges may only test
  via Rovo Studio — video should show both if possible, Rovo at minimum.
- Participant count is high (8,225 registered by Dec 7 per secondary
  source); bonus odds are real but not guaranteed. No amount promised.

## 2026-12-13 deploy-prep session (offline, subagent)
- Integrity re-verified: manifest YAML parses; actions == rovo:mcp tools ==
  skill dependencies (5/5); 5 function handlers match 5 exports in
  src/stall-sentinel-mcp.js; app.rovo lengths tag 8/desc 67/kw 24 in limits;
  single scope read:jira-work. `npm test` re-run: 7/7 PASS (node v24.22.1).
- Remaining placeholders (all need account/deploy, cannot fix offline):
  manifest app.id, Devpost installation link, MCP endpoint appId, GitHub URL.
- browser.search corrections: `forge register` (not create) mints app.id;
  Rovo requires demo site (forge site provision + install --demo-site;
  bundle site has no Rovo); agent hidden until Browse Agents → Enable;
  app.rovo may be rejected by current CLI schema (enforcement 2027-01-05)
  → fallback documented in manifest + DEPLOY_RUNBOOK.md; CLI 16 needs
  Node ^24.22.1 (VM has exactly v24.22.1); deadline re-confirmed
  2026-12-22 12:00 PT = 15:00 EST (Tue).
- Gemini independent positioning review (vault wrapper): adopted —
  tagline → "Deterministic delivery-risk intelligence for Jira, Rovo and
  MCP agents"; draft-mitigation now also emits standup/Slack escalation
  snippet; searchJql paginates via nextPageToken (cap 300) with coverage
  note when capped; video script front-loaded (payoff by 0:45, target
  2:45); Dec 21 freeze. Rejected: jira:projectPage UI (new surface +
  deploy risk in remaining window; factor math already printed per tool).
- Added: DEPLOY_RUNBOOK.md (full steps + fallbacks), DEMO_SEED.md (10-issue
  seed table w/ expected signals), LICENSE (MIT), .gitignore.
- Still UNVERIFIED: everything past `forge login` — no Atlassian/Devpost
  account yet, Forge CLI not installed, app never deployed. Handler form
  `<file>.<export>` and @forge/api ^8.0.0 to confirm at first deploy.
