# HACKOVERFLOW-2k26 Countdown

A React + Vite countdown for the 24-hour HACKOVERFLOW-2k26 hackathon at S.R.K.R Engineering College. The page opens on a **Launch** screen; pressing **LAUNCH** starts the clock at `24:00:00`, which runs down to `00:00:00`. The theme is warm white, orange and red.

## Quick start

```bash
npm install
npm run dev       # local dev server with hot reload
npm run build     # production build into dist/
npm run preview   # serve the built dist/ locally
```

Requires Node.js 20.19+ or 22.12+. Tech logos come from [simple-icons](https://simpleicons.org) (CC0); the Java badge is drawn in-house because Java's logo is not in that set.

## Project structure

```text
index.html                 Vite entry (fonts, meta tags)
vite.config.js             base: './' so the build works from any sub-path
public/assets/             logos (and the unused poster), served as-is
public/audio/              recorded clips (clip-1.mp4 … clip-6.mp4) for Voice settings
src/
  main.jsx                 React root
  App.jsx                  page layout, launch gate, sounds, announcements
  config.js                duration, storage key, messages, asset paths
  styles.css               the whole theme and responsive layout
  hooks/
    useLaunch.js           launch time in localStorage, synced across tabs
    useCountdown.js        drift-free remaining/elapsed time from Date.now()
    useAudio.js            loud chimes, spoken reminders, persistent mute
  reminders.js             reminder schedule and spoken messages
  components/
    LaunchScreen.jsx       full-screen gate with the LAUNCH button and launch sequence
    Finale.jsx             end-of-event celebration (bouquet, congratulations, car)
    TechRoll.jsx           rolling tech-stack logos (src/techStack.jsx lists them)
    CountdownPanel.jsx     HH:MM:SS tiles, hourglass + mood emoji, status pill, progress bar
    Peeker.jsx             student avatar that peeks over the seconds tile now and then
    TopBar.jsx             club logo, sound / voice / timer-control / reset / fullscreen buttons
    TimerControl.jsx       set the time left and see the timer history (hooks/useTimerHistory.js)
    EventIntro.jsx         title, tagline, date and venue chips
    BottomRow.jsx          closing tagline under the timer
    SideDecor.jsx          jiggling graduation caps beside the timer
    Footer.jsx, Particles.jsx, Icons.jsx
```

## How the countdown works

- **Before launch:** a full-screen launch gate shows `24:00:00` and the LAUNCH button (focused, so Enter/Space works).
- **Launch:** pressing LAUNCH plays a ~10 s launch sequence: only the rocket from the button icon lifts off (the button stays still), turning red as it clears the button and climbing off the top of the screen with a flame trail and a rising lift-off sound, tech-stack logos (Java, Python, C++, C, JavaScript, TypeScript, React, Node.js, HTML, CSS, Git, GitHub, Docker, Linux, MongoDB, MySQL, Kotlin, Go, Rust, TensorFlow, Flutter, Firebase, Android) roll slowly one after another from the bottom-left to the top-right (about 4.5 s each, so every logo is easy to see), each on its own diagonal line. One second after the logos start, a 😎 pops into the centre, gives a 👍, and "Let's begin the battle, guys!" appears beneath it while the logos keep rolling around it. The launch screen then fades and the timer animates in at a full `24:00:00`; the clock starts at that moment. The start time is saved to `localStorage` (`hackoverflow-2k26:launchedAt`). With reduced motion enabled in the OS, the sequence is skipped.
- **Live:** remaining time is always computed as `launch + 24h − Date.now()`, re-rendered just after each second boundary and again whenever the tab becomes visible. Refreshes, sleep and throttled background tabs do not cause drift; a refresh resumes where the clock should be.
- **Final stretch:** the panel intensifies in the last hour, 10 minutes, minute and 10 seconds.
- **Complete:** a ~10 s finale: the page blurs, a 💐 bouquet and "Congratulations!" appear with confetti, and a sports car starts up (exhaust puffs), zooms across the screen, comes back along the top and parks in the centre. Then the final `00:00:00` animates back in with a flare. Click anywhere or **Skip** to end it early. It plays only when the clock reaches zero on screen (not when a finished page is reopened) and is skipped for reduced-motion users.
- **Reset:** the circular-arrow button in the top bar (visible after launch) asks for confirmation, then clears the saved launch and returns to the launch screen. Use it after testing or an accidental launch.
- **Timer control** (clock button in the top bar, or "Resume a previous timer…" on the launch screen): type the time remaining (HH:MM:SS) and press **Start from this time** / **Set timer**; the clock continues from exactly that value. Use it to resume after an accidental reset, a crash or a power cut.
- **History** (same panel): every launch, reset (with the time left), manual change, finish, and period when the page was off (closed, crashed or no power for more than about 20 s, with the time left when it went off) is saved in the browser. Each entry has a **Resume** button that restarts the clock from that entry's time left. The countdown itself keeps running while the page is off, because it is based on the launch time; Resume is for when you want to give that time back.

## Sound reminders

Sound is **on by default**. Each reminder plays a loud chime, then a spoken message (browser speech synthesis, Indian-English voice when available), and shows a toast at the top of the screen:

| When (time remaining) | Says |
|---|---|
| Launch | "Hack Overflow twenty twenty-six has begun. You have 24 hours. Happy hacking!" |
| Every 2 hours, 22 h → 2 h | "Attention hackers. N hours remaining." |
| 1 hour | "Attention hackers. One hour remaining. Time to start wrapping up." |
| 30 minutes, 15 minutes, 30 seconds | e.g. "Fifteen minutes remaining. Start finalising your demo." |
| Last 10 seconds | counts aloud "10, 9 … 1" with beeps |
| Zero | "Time is up! Hands off your keyboards…" |

- **Mute:** the **SOUND ON / MUTED** button in the top bar, the Mute button on the launch screen, or press **M**. The choice is remembered in the browser. Toasts still appear while muted.
- **Test sound** on the launch screen plays a sample reminder, so you can set the speaker volume before launching.
- **Voice settings** (sliders button in the top bar, or on the launch screen): choose any voice installed on the computer, pick a tone preset (Announcer, Natural, Energetic, Calm), or fine-tune pitch, speed and voice volume, with a Preview button. Settings are saved in the browser.
- **Custom message:** type any text in the box in Voice settings and press **Preview voice** to hear it (empty box = time remaining). The script is detected automatically (Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Gujarati, Punjabi, Odia, Arabic/Urdu, Chinese, Japanese, Korean, Russian, Thai, Greek, Hebrew) and a voice for that language is chosen; if none is installed, the panel says so. Latin-script languages use the voice selected in the dropdown. **Stop** cuts off a long message. Which voices exist depends on the OS and browser; Microsoft Edge on Windows includes natural-sounding "Online" voices (e.g. Microsoft Neerja / Prabhat, English India).
- **Audio clips:** Voice settings lists the recorded clips from `public/audio/`. Click one to play it exactly as recorded (only one plays at a time); click again, press **Stop**, or close the panel to stop it. Clips play even when the site is muted. To add, remove or rename clips, edit `AUDIO_CLIPS` in `src/config.js`.
- Browsers block audio until the page is clicked. Pressing LAUNCH counts. After a page reload, a "Click anywhere to enable voice reminders" hint appears until someone clicks.
- Reminders only fire when the clock passes a mark while the page is open; reopening the page never replays old ones. If the laptop sleeps through several marks, only the latest plays.
- Messages and marks live in [src/reminders.js](src/reminders.js); chime shapes and loudness in [src/hooks/useAudio.js](src/hooks/useAudio.js).

### Limits to know

- The launch is stored **per browser**. Launch on the display machine you will project from; other devices are not synced. Tabs in the same browser stay in sync.
- The visitor's system clock is the time source. Changing it while live changes the display.
- If the browser blocks storage (some private modes), the countdown still works but a refresh returns to the launch screen.

## Configuration

Edit [src/config.js](src/config.js): `durationHours`, `completionMessage`, `storageKey`. Event date/venue text lives in [src/components/EventIntro.jsx](src/components/EventIntro.jsx); colours are CSS variables at the top of [src/styles.css](src/styles.css).

## Deploy

Run `npm run build` and publish the `dist/` folder to any static host (GitHub Pages, Netlify, Vercel). Because `base` is `./`, the build also works from a GitHub Pages project URL such as `https://<user>.github.io/<repo>/`.

For GitHub Pages, either push `dist/` to a `gh-pages` branch, or use a GitHub Actions Pages workflow that runs `npm ci && npm run build` and uploads `dist/`.

## Manual checklist before the event

- Open the page: the launch screen shows `24:00:00`.
- Press LAUNCH: the clock reads `24:00:00`, then `23:59:59`…
- Refresh: the countdown continues without the launch screen.
- Press reset and confirm: back to the launch screen at `24:00:00`.
- Open Timer control, check the reset appears in History, press **Resume** on it: the clock continues from the time it had.
- Press **Test sound** on the launch screen and set the speaker volume; check that **M** mutes and unmutes.
- Check the fullscreen button, a phone-width layout, and reduced-motion mode.
