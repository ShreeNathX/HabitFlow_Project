# Daymark AI Planner Test Plan

Scope: the static Daymark goal form, Gemini plan generation, daily check-ins, fallback behavior, and credential handling.

## Cases

1. **No API key:** Submit a goal without a key. The app should route to Privacy, avoid a Gemini request, and avoid saving the goal.
2. **Gemini happy path:** Generate a 30-day beginner Python plan with 30 minutes per day. The response should include an assessment, 30 sequential days, complete task fields, distinct titles, and no task longer than the selected time.
3. **Daily tracker:** Mark today complete. Home and the Plan list should show the check-in; it should remain after plan regeneration.
4. **Provider failure:** Return a provider error. The app should save a local fallback plan and preserve check-ins.
5. **Credential handling:** Keep the key in tab session storage only, clear it on request, and keep it out of local storage, files, and Git history.
6. **Browser presentation:** Confirm the form, Privacy setup, plan list, and tracker in Edge.

## Execution results (2026-12-05)

1. **Pass:** The runtime harness confirmed a missing key prevents a Gemini call. The handler routes to Privacy and returns before the save path.
2. **Pass:** A live request to Gemini 3.5 Flash-Lite returned 30 ordered Python days, distinct titles, complete task fields, an assessment, and tasks within 30 minutes.
3. **Pass:** The app runtime harness rendered Day 1 of 30; marking it complete showed `Completed` and `DONE` in the plan.
4. **Pass:** A simulated provider error produced a 30-day local fallback and preserved the existing check-in.
5. **Pass:** The harness confirmed the synthetic test key stayed in session storage, was clearable, and did not enter local storage. A credential-pattern scan found no key in the worktree or the previously pushed commit.
6. **Not run:** Edge visual interaction was unavailable to this chat’s browser controls. No in-app browser was used.
