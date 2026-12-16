# DEMO_SEED — exact demo project for video + screenshots

Create project **KAN** (Kanban) on the demo site. If KAN is taken, use the
assigned key everywhere (video narration, Devpost examples). Create issues
in the order listed; do NOT edit the "stale" ones afterwards (`updated`
drives staleness points — fresh issues score on overdue/unassigned/blocked/
priority instead, which is enough for the demo).

Assignees: use demo-site seeded users if present; otherwise assign to
yourself for "assigned" rows. Unassigned rows must stay unassigned.

| # | Summary | Status | Priority | Assignee | Due date | Expected signal |
|---|---|---|---|---|---|---|
| 1 | Migrate billing DB to new cluster | In Progress | Highest | (unassigned) | 5 days ago | overdue + unassigned + highest → critical, top of scan |
| 2 | Fix checkout timeout on mobile | In Progress | High | you | 2 days ago | overdue + high → at-risk/critical |
| 3 | Vendor API keys rotation | To Do | High | (unassigned) | tomorrow | due-soon + unassigned-high → at-risk |
| 4 | Payment gateway upgrade | In Progress | Medium | you | +10 days | blocked by #5 → +20 blocked |
| 5 | Legal review of gateway contract | To Do | Medium | you | +14 days | the blocker; link: #5 **blocks** #4 |
| 6 | Rewrite onboarding emails | In Progress | Low | you | (none) | in-progress no due date → watch (+5) |
| 7 | Update README screenshots | To Do | Low | you | +21 days | healthy baseline |
| 8 | Ship dark mode toggle | Done | Medium | you | — | done → excluded from scan |
| 9 | Investigate flaky CI on main | In Progress | High | you | +3 days | workload concentration (you hold most WIP) |
| 10 | Audit S3 bucket policies | To Do | Highest | (unassigned) | +1 day | due-soon + unassigned-highest |

Link step: open #5 → Link issue → "blocks" → #4. Verify on #4 it shows
"is blocked by" #5 (that inward link is what the engine reads).

Expected scan result (fresh seed, staleDays=7): #1 critical (~75–85),
#2/#10/#3 at-risk, #4 watch/at-risk with "blocked by KAN-5" named,
#7 healthy, #8 absent. If numbers differ, narrate the factors shown —
never narrate a score the screen doesn't show.

Standup digest: move #9 or comment on #2 right before recording so the
24h movement section is non-empty; quiet-WIP section will be empty on a
fresh seed (tool says so explicitly — fine, don't fake it).

Workload: you hold ~6 open, unassigned = 3 → concentration + unassigned
story in one screen.
