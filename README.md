# Aura — AI fitness coach (interactive prototype)

A working web version of the Aura app designed in Figma ("Refrences" file, page "AI App – Oria style").
Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Deploy to Netlify

**Drag and drop (fastest)**
1. Go to app.netlify.com → Add new site → Deploy manually.
2. Drag this `aura-app` folder onto the page. It's live in a few seconds.

**From GitHub**
1. Push this folder to a repo.
2. Netlify → Add new site → Import from Git → pick the repo.
3. Leave the build command empty. Set the publish directory to `aura-app` (or `.` if the folder is the repo root).

## What works
- Auth: welcome, sign up (live password strength), sign in (error state after a short password), forgot password, 6-digit code, new password rules, success.
- Onboarding: goal, level and location chips.
- Home: animated activity ring, log water, today's plan, Ask Aura.
- Workouts: search, category filters, detail, favourites, and a real guided workout timer (sets, skip, previous, pause, finish).
- Aura chat: scripted coach replies that stream in, photo attachments, copy, save and retry, tools sheet, voice-note share sheet (plays back with text-to-speech).
- Voice: real speech-to-text in Chrome, Edge and Safari (needs mic permission and HTTPS, which Netlify provides). Falls back to a demo transcript.
- Progress (week, month and year), Nutrition (day picker), Profile, Goals, Notification settings, Units, Privacy (downloads your data as JSON), Inbox, PRO paywall (no payment), Edit profile (photo upload), Sign out.

Everything is saved in the browser's localStorage. "Restart demo" on desktop resets it.

## Files
- `index.html`: the shell (phone frame on desktop, full screen on mobile)
- `css/styles.css`: design tokens from the Figma paint styles, plus all components
- `js/icons.js`: line icons
- `js/data.js`: sample workouts, chats, coach replies, notifications
- `js/app.js`: router, state and every screen
