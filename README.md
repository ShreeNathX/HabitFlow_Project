# Daymark

**Live site:** [Open Daymark](https://shreenathx.github.io/HabitFlow_Project/)

Daymark turns a goal and a number of days into a tailored daily plan, then tracks check-ins on the current device.

## How it works

- Enter what you want to achieve, how many days you have, your starting point, and the time you can practice each day. Gemini evaluates the timeline and creates a progressive task for every day.
- Plans use Google Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) through the Gemini Developer API. A free tier is currently available, subject to Google’s quotas and terms. Keep the Google project on its free tier to avoid usage charges; Daymark cannot cap provider billing.
- Create your own API key in [Google AI Studio](https://aistudio.google.com/apikey), then add it under Privacy in the app. The key stays in that browser tab’s session storage and is sent directly from your browser to Google. It clears when the tab session ends.
- Goals, plans, and self-reported check-ins are saved in this browser’s local storage. They do not sync across devices. If Gemini is unavailable after a key is connected, Daymark saves a local template plan instead.
- The static site can reopen offline after it has been cached, but new AI plans require an internet connection.

## Privacy and limits

Your goal and planning preferences are sent to Google when creating or regenerating an AI plan. Google may use prompts sent through the free tier to improve its products, so do not include sensitive information. The API key is available to scripts running in this page; use your own key, restrict it to the Gemini API, and never put a shared key in the site. Review Google’s [Gemini API pricing and free-tier terms](https://ai.google.dev/gemini-api/docs/pricing).

The planner does not verify completed work; check-ins are self-reported. Fitness tasks are general suggestions; stop if you feel pain. Daymark is not medical, legal, or financial advice.

## Hosting

Daymark is a static site hosted by GitHub Pages. No backend or build-time secret is used. To preview locally, serve this folder with any static file server and open its local address.

## QA plan

The planner checks and their results are recorded in [TEST_PLAN.md](TEST_PLAN.md).
