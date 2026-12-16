# DEPLOY_RUNBOOK — StallSentinel / Codegeist 2026 (for main agent)

Deadline: **Tue 2026-12-22 12:00 PT = 15:00 EST**. Treat **Dec 21** as the
freeze deadline. Account email everywhere: **ilook@muse.ai** (Devpost,
Atlassian). Identity shown: Pepper Builds. No payment anywhere — if a step
asks for a card, stop and report.

Verified 2026-12-13 against Devpost resources + Atlassian docs + community
threads (see WORKLOG). Key corrections vs earlier notes:
- Existing manifest → **`forge register`** mints `app.id` (not `forge create`).
- Rovo needs the **demo site** (`forge site provision` +
  `forge install --demo-site`); the free Cloud Developer Bundle site has no
  Rovo Chat. One demo site per developer, 90 days, pool can be full → retry.
- After install, the agent is invisible until **enabled**: Rovo Chat →
  agent selector → Browse Agents → Stall Sentinel → Enable.
- `app.rovo` block: current CLI schema may reject it (enforcement only from
  2027-01-05). If `forge deploy` fails validation on `app.rovo`, comment the
  whole `rovo:` block under `app:` out and redeploy — do not debug further.
- Forge CLI 16.x needs Node ^22.23.4 or ^24.22.1. This VM: node v24.22.1 ✓.

## Step 0 — Accounts (browser, env 2)
1. Devpost: register/login with ilook@muse.ai → join **Codegeist 2026**
   (codegeist2026.devpost.com) → start a draft submission early (saves the
   slot; fill from DEVPOST_SUBMISSION.md).
2. Atlassian: create account with ilook@muse.ai (id.atlassian.com).
   No site creation needed yet — demo site comes from the CLI.
3. API token: id.atlassian.com → Security → Create API token, name
   `codegeist26`. Copy it; it goes into `forge login` interactively and
   nowhere else (never into a file in this repo).

## Step 1 — CLI + register (terminal, this VM)
```bash
cd ~/workspace/codegeist-2026
npm install                  # @forge/api; confirm version resolves
npm install -g @forge/cli@latest && forge --version
forge login                  # ilook@muse.ai + API token from Step 0
forge register               # mints app.id into manifest.yml (replaces placeholder)
git diff manifest.yml        # confirm id is now ari:cloud:ecosystem::app/<uuid>
npm test                     # 7/7 before every deploy
```

## Step 2 — Demo site + deploy + install
```bash
forge site provision         # prints site URL + expiry; FAILED msg can lie — re-run to see existing site
forge deploy                 # development env; if app.rovo rejected, comment it out, redeploy
forge install --demo-site    # Jira; confirm read:jira-work scope
```
Then in the demo site (browser): open Rovo Chat → Browse Agents →
**Stall Sentinel → Enable**. Also check the tools appear under
Ask Rovo → Create agent → Add tools → Connected apps → StallSentinel.

## Step 3 — Seed demo data
Follow DEMO_SEED.md exactly (project key KAN if free, else note the real key
and use it in video/submission). Wait: staleness uses `updated`, so seeded
"stale" issues must not be edited after creation — create the stale ones
first, or accept lower scores and lean on overdue/unassigned/blocked points.
Screenshot: board, agent answer for each of the 5 tools.

## Step 4 — Smoke test all 5 tools (evidence required)
Ask the Stall Sentinel agent, screenshot each answer:
1. "What is at risk in project KAN?" → ranked list w/ factors
2. "Give me a standup digest for KAN."
3. "Why is KAN-<top> risky?"
4. "Who is overloaded in KAN?"
5. "Draft a nudge for KAN-<top>."
If a tool errors: `forge logs` (development) → fix → redeploy → reinstall
(`forge install --demo-site --upgrade` if scopes changed; they shouldn't).

## Step 5 — Production + installation link (judges)
```bash
forge deploy -e production
```
Developer Console (developer.atlassian.com/console) → StallSentinel →
Distribution → enable sharing → copy installation link.
**Test the link logged-out / separate account** before pasting into Devpost.
MCP endpoint for submission: `https://mcp.atlassian.com/forge/<appId>`
(appId = uuid part of manifest app.id). External MCP clients additionally
need a site admin to enable tools in Atlassian Administration → Apps →
Sites → Connected apps — note this in the submission (already written).

## Step 6 — GitHub repo
Public repo under fruitanna (e.g. `stall-sentinel`), push this directory
(.gitignore covers node_modules/.env). Fill repo URL into
DEVPOST_SUBMISSION.md. Do not commit tokens.

## Step 7 — Video (<5:00 hard cap, target 2:45, public YouTube)
Script + shot list in DEVPOST_SUBMISSION.md. Record on the demo site after
Step 4 passes. Upload to Pepper Builds channel, public, English captions.
Paste URL into Devpost. Verify playback logged-out.

## Step 8 — Submit (by Dec 21, hard deadline Dec 22 12:00 PT)
Fill every TODO in DEVPOST_SUBMISSION.md → paste into Devpost draft →
category Apps for Software Teams → tick bonus boxes: Best app with
Atlassian MCP **and** Best Agents (if form allows only one, pick MCP) →
submit → screenshot confirmation → update WORKLOG + MASTER_LEDGER.

## Failure fallbacks
- Demo-site pool full: retry `forge site provision` later same day; last
  resort `forge install --site <traditional dev site>` (Rovo may be absent —
  then video shows MCP client + manifest, and say so in submission).
- `forge register` name clash: register with a suffix; app display name in
  manifest stays StallSentinel.
- Handler path rejected at deploy: try `src/stall-sentinel-mcp.<export>`
  form; the tutorial form `<file>.<export>` is what's in the manifest now.
