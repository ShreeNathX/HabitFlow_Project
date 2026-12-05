# Daymark AI Planner Test Plan

Scope: the static Daymark goal form, Gemini plan generation, daily check-ins, fallback behavior, and credential handling.

## Cases

1. **No API key:** Submit a goal without a key. The app should route to Privacy, avoid a Gemini request, and avoid saving the goal.
2. **Gemini happy path:** Generate a 30-day beginner Python plan with 30 minutes per day. The response should include an assessment, 30 sequential days, complete task fields, distinct titles, and no task longer than the selected time.
3. **Daily tracker:** Mark today complete. The dashboard should show the check-in, and it should remain after reloading the page.
4. **Provider failure:** Return a provider error. The app should save a local fallback plan and preserve check-ins.
5. **Credential handling:** Keep the key in tab session storage only, clear it on request, and keep it out of local storage, files, and Git history.
6. **Browser presentation:** Confirm the form, Privacy setup, plan list, and tracker in the built-in browser.
7. **Goal variety:** Generate fitness, creative, and career plans with different day and time limits. Assessments and tasks should fit each goal and respect the limits.
8. **Multiple saved goals:** Select a previously saved goal and confirm its daily challenge, plan, and check-ins are shown.

## Execution results (2026-12-05)

1. **Pass:** The runtime harness confirmed a missing key prevents a Gemini call. The handler routes to Privacy and returns before the save path.
2. **Pass:** A live request to Gemini 3.5 Flash-Lite returned 30 ordered Python days, distinct titles, complete task fields, an assessment, and tasks within 30 minutes.
3. **Pass:** In the built-in browser, marking Day 1 complete updated the challenge, completion count, streak, and weekly progress. These remained after reloading the page.
4. **Pass:** A simulated provider error produced a 30-day local fallback and preserved the existing check-in.
5. **Pass:** The harness confirmed the synthetic test key stayed in session storage, was clearable, and did not enter local storage. A credential-pattern scan found no key in the worktree or the previously pushed commit.
6. **Pass:** The built-in browser saved the supplied key for the tab, generated the Python plan, showed its assessment and all 30 daily tasks, and completed the Day 1 check-in. After reload, the plan and check-in remained available and Privacy still reported a tab-session key. The browser session did not expose the key in page output.
7. **Pass:** In the built-in browser, Gemini tailored the 14-day beginner fitness plan to walking, gentle strength, and recovery; the 7-day guitar plan to chord practice and a simple performance; and the 14-day career plan to a small data project and interview preparation. Assessments reflected the different timelines, and task lengths stayed within 30, 15, and 30 minutes respectively.
8. **Pass:** The published app now provides an accessible selector for each saved goal. Switching from Python (1 completed day) to Fitness (0 completed days) showed each goal’s own Day 1 and progress. The selected Fitness plan remained active after reload.

## Automated checks (2026-12-06)

The Pages workflow now runs `node --test tests/app.test.cjs` before packaging. All six checks pass locally. They cover stylesheet packaging and worker caching, local date keys, the ended-plan state, delete confirmation and cancellation, a year of fallback tasks across three goal types, and timeout fallback behavior using a synthetic test key.
