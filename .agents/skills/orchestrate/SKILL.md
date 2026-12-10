---
name: orchestrate
description: Orchestrate multiple implementation tasks as unattended batch runs, typically for implementing features. Each task executes in its own fresh "pi -p" session with isolated context, commits onto a dedicated batch branch (never pushes), and writes a detailed log file to the repo's log/ folder. Use when the user asks to orchestrate tasks, run a batch of tasks, do unattended implementation runs, or execute several tasks in separate sessions.
---

# Orchestrate: unattended multi-task batch runs

The parent session (this one) is a **pure orchestrator**. It launches each task as a
separate one-shot `pi -p` subprocess. Sub-agent sessions are fully isolated: they never
see each other's context, and the parent never sees theirs.

## Hard rules for the parent

1. **One task = one `pi -p` invocation.** Never run two `pi -p` processes for the same
   task concurrently unless the tasks are independent and the user asked for parallelism.
2. **Never read log files.** The parent must NOT `read`, `cat`, `tail`, `grep`, or
   otherwise inspect any file inside `log/`. Rely only on the subprocess **exit code**
   to determine success or failure. This keeps task details out of the parent context.
3. **Never ask the user for input.** This skill runs unattended. Sub-agents
   resolve every ambiguity themselves on a best-effort basis. The parent never blocks on
   questions either: proceed with reasonable defaults and note them.
4. **Run everything from the repository root.** `cd` to the repo root before launching
   sub-agents so relative paths, context files, and the `log/` folder resolve correctly.
5. **Never push.** Commits only. If a sub-agent tries to push, that is a failure.

## Workflow

### 1. Prepare

- Confirm the working directory is a git repository root (`git rev-parse --show-toplevel`).
- **Lock against overlapping batches.** Take an atomic lock:
  ```bash
  mkdir <repo-root>/.orchestrate.lock && echo "$(date) pid=$$" > <repo-root>/.orchestrate.lock/info
  ```
  If `mkdir` fails because the directory exists, another batch is running (or crashed
  without cleanup). Do NOT proceed: report the lock path and its `info` file content and
  abort. **Remove the lock (`rm -rf <repo-root>/.orchestrate.lock`) on every exit path** —
  normal completion, abort, and errors alike — before reporting.
- **Verify a clean working tree.** `git status --porcelain` must be empty (ignore the
  `.orchestrate.lock/` entry itself, which the lock step just created). If it is not,
  abort the batch and report the offending files — never start a batch on top of a dirty
  tree, since unattended commits could sweep up unrelated work-in-progress.
- Record the starting branch: `ORIGINAL_BRANCH=$(git rev-parse --abbrev-ref HEAD)`.
- **Create the dedicated batch branch.** All task commits for this run land on it, never
  on ORIGINAL_BRANCH directly:
  ```bash
  git checkout -b orchestrate/batch-<YYYY-MM-DD_HHMMSS>
  ```
  Leave HEAD on the batch branch when the batch finishes, so the user can review and
  merge it.
- Create the log folder if needed: `mkdir -p log`.
- Log files are local-only audit artifacts: `log/` is git-ignored and must NEVER be
  committed (no `git add -f log/...` under any circumstance). If `log/` is not in
  `.gitignore`, add it; otherwise leave `.gitignore` alone.

### 2. Build the task list

Parse the tasks from the user's request. Each task gets:

- **slug**: a verbose, kebab-case identifier derived from the task description, long
  enough to be unambiguous, e.g. `add-pagination-to-recipe-list-endpoint`.
- **timestamp**: current time as `YYYY-MM-DD_HHMMSS` (use `date +%Y-%m-%d_%H%M%S`).
- **log path**: `log/<timestamp>_<slug>.md` — verbose on purpose so log files map
  1:1 to tasks and can be scanned chronologically.
- **failure branch**: `orchestrate-failed/<timestamp>_<slug>` — pre-assign the name so
  the parent always knows it for the report without reading any log. The sub-agent only
  creates this branch if the task ends FAILED or PARTIAL; successful tasks never touch it.

Every task runs on the batch branch created in step 1; the parent verifies after each
failed task that HEAD is still on that batch branch.

If the user did not supply tasks, do not ask — run a single best-effort pass on whatever
was provided, or stop with a clear message if there is nothing to run.

### 3. Launch each task

For each task, run (via the bash tool, with a generous timeout — batch tasks may take
a long time):

```bash
cd <repo-root> && pi -p --name "orchestrate-<slug>" "<PROMPT>" \
  > "/tmp/orchestrate-stdout-<slug>.txt" 2>&1; echo "exit code: $?"
```

**Always redirect stdout/stderr to a file — never let sub-agent output reach the parent
context.** The final assistant text of `pi -p` goes to stdout; printing it would pollute
the parent session with task details. Use `/tmp/orchestrate-stdout-<slug>.txt` (kept out
of the repo), and do not `cat`, `tail`, or otherwise read it during the batch.

Use the prompt template below. Capture the exit code. After a **failed** task (non-zero
exit or timeout), verify repo state before starting the next task:

```bash
git -C <repo-root> rev-parse --abbrev-ref HEAD && git -C <repo-root> status --porcelain
```

HEAD must be on the batch branch. If a crashed sub-agent left HEAD on a failure branch
or the tree dirty with its work, finish the isolation yourself: `git checkout -b
orchestrate-failed/<timestamp>_<slug>`, commit the leftover changes there, then
`git checkout` the batch branch. Never carry a failed task's changes into the next one.
Then immediately proceed to the next task — do not analyze, summarize, or inspect
anything the sub-agent did (branch names and `git status` are fine; log files are not).

#### Sub-agent prompt template

```text
You are an autonomous unattended implementation agent running a single task from a
nightly batch. You have no ability to ask questions and no human will read your output
until later. Work in the current directory (the repository root).

TASK:
<full task description>

RULES:
- Best effort: this task must be completed autonomously. For every ambiguity
  (design choice, missing spec, error strategy, dependency decision, scope question),
  decide what you consider best, implement it, and move on. Never stop to ask.
- OpenSpec apply: if this task runs the openspec-apply-change workflow (or any
  part of it), these batch RULES are DOMINANT over the workflow's own guidance.
  The workflow says to pause and ask the user on ambiguity, unclear tasks, design
  issues, or added scope — ignore those pause instructions: make the best-effort
  decision, record it in DECISIONS and PROBLEMS, and continue to completion.
  Only a hard external blocker (missing tooling, failing build, unreachable
  service) may end the run early, and then as FAILED/PARTIAL per the rules below.
  Tick task checkboxes in tasks.md only for tasks whose specified behavior is
  fully implemented.
- Document every non-trivial decision you make in the log file, with a one-line
  rationale.
- Write a log file at: log/<timestamp>_<slug>.md
  The log file MUST contain:
  1. Task description (verbatim).
  2. Timestamps: start and end time.
  3. STATUS: exactly one of SUCCESS, PARTIAL, or FAILED.
  4. Summary: what you actually did, file by file.
  5. DECISIONS: every ambiguity encountered, the decision made, and why.
  6. PROBLEMS: errors, blockers, warnings, anything a human should verify.
  7. NEXT STEPS: suggested follow-up work, if any (empty list if none).
  Write the log file incrementally as you work, so a crash still leaves evidence.
- Git: at task start, record the current branch name with
  `git rev-parse --abbrev-ref HEAD` (call it ORIGINAL_BRANCH).
- On SUCCESS: stage and commit your changes on the ORIGINAL_BRANCH with message
  "orchestrate(<slug>): <short summary>" — commit only, NEVER push.
- On FAILED or PARTIAL (including crashing into a bad state): isolate the damage.
  1. Create and switch to the failure branch: `git checkout -b
     orchestrate-failed/<timestamp>_<slug>`
  2. Stage and commit all of your work (partial included) on that branch — never the
     log file — message "orchestrate(<slug>): FAILED/PARTIAL - <short summary>".
  3. Switch back to the branch you started on (recorded at task start) with
     `git checkout <that-branch>` so the next task starts from a clean state.
  4. Record the failure branch name in the log file.
  NEVER push. If you made no changes at all, skip the commit but still write the log.
- Never commit unrelated pre-existing dirty changes: check `git status` first and stage
  only files you touched. NEVER stage the log file (`log/` is git-ignored); do not use
  `git add -f` to force it in.
- Always write the log with a final STATUS (SUCCESS, PARTIAL, or FAILED) before exiting,
  even if you fail partway, so the batch can be audited.

Do not wait for confirmation. Begin now.
```

Notes for the parent:

- Quote the prompt safely (heredoc or a temp file if the task text contains quotes or
  backticks), e.g.:
  ```bash
  cd <repo-root> && pi -p --name "orchestrate-<slug>" "$(cat /tmp/orchestrate-prompt-<slug>.md)"
  ```
- Use a long bash timeout (e.g. 3600s per task, or as the user specifies).
- Sessions MUST stay persistent: never pass `--no-session`. Each task's session is
  saved under the name `orchestrate-<slug>` so a failed task can later be debugged
  with `pi --resume`. Mention this in the summary.

### 4. After all tasks

Verify which failure branches actually exist (branch listing is allowed; log files are
not):

```bash
git -C <repo-root> branch --list "orchestrate-failed/*"
```

Report a table back to the user:

| Task | Slug | Log file | Exit code | Result | Failure branch |

Derive Result from the exit code only (0 → completed, non-zero → failed, timeout → timed
out). In the Failure branch column, list `orchestrate-failed/<timestamp>_<slug>` for
failed/timed-out tasks that exist in `git branch --list` (mark tasks whose branch is
missing, e.g. "(none — no changes committed)"), and "—" for completed tasks. Do NOT
read the log files; if the user wants details, point them at the log file paths, the
failure branches, and the session names.

**The report MUST state this caveat explicitly, verbatim in substance:**

> Note: exit code 0 only means the sub-agent process ran to completion — it does NOT
> mean the task succeeded. A sub-agent can finish cleanly while reporting STATUS: FAILED
> or PARTIAL in its log. The authoritative per-task status is the STATUS field in
> `log/<timestamp>_<slug>.md`. Tasks with exit 0 and no failure branch are *likely*
> successful but unverified; audit the log files to confirm.

## Failure handling

- A failed task does not stop the batch: continue with the remaining tasks, but only
  after its work is isolated on `orchestrate-failed/<timestamp>_<slug>` and HEAD is back
  on ORIGINAL_BRANCH.
- If `pi` itself is missing or auth is broken, stop and report immediately.
- If `log/` cannot be created (permissions), report and ask nothing — abort the batch
  with an explanation, since logs are mandatory.
- **Always release `.orchestrate.lock`** on every exit path, even after aborting.

## After the batch: hand-off

- Leave HEAD on the batch branch `orchestrate/batch-<YYYY-MM-DD_HHMMSS>`.
- The report must state the batch branch name prominently, plus ORIGINAL_BRANCH, so the
  user can review (`git log ORIGINAL_BRANCH..orchestrate/batch-...`, `git diff`), merge
  into their branch, or drop the whole batch by simply checking out ORIGINAL_BRANCH.
- Remind the user that `orchestrate-failed/*` branches hold isolated failed/partial work.