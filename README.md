# HACKOVERFLOW-2k26 Countdown

A static, dependency-free hackathon countdown built with HTML, CSS, and vanilla JavaScript. It uses the supplied event poster and matches its midnight navy, electric blue, and warm gold palette.

## Project structure

```text
index.html
style.css
script.js
README.md
assets/
  hackoverflow-poster.jpeg
  srkr-college-logo-from-poster.png
  srkr-coding-club-logo.png
  srkr-coding-club-logo-original.png
```

## Event schedule configuration

Edit the `CONFIG` object at the top of `script.js`. The current schedule is 10:00 AM IST on 18 December 2026. If it changes, preserve an explicit UTC offset, for example:

```js
startTimestamp: '2026-12-18T10:00:00+05:30',
durationHours: 24,
```

The shared schedule is fixed in the deployed JavaScript. Before the start, the page counts down to the start. During the event, it counts down the 24-hour duration and shows elapsed progress. Once complete, it stays at `00:00:00` after refresh. No visitor controls can alter the public schedule, and local storage is not used as an authority.

## Poster and logo

The supplied poster is stored at `assets/hackoverflow-poster.jpeg` and shown as a small visual on the page. The college emblem at the top left was cropped from the poster into `assets/srkr-college-logo-from-poster.png`. The supplied coding-club logo appears at the top right as `assets/srkr-coding-club-logo.png`; only surrounding white whitespace was trimmed to fit the header. The original supplied image is kept as `assets/srkr-coding-club-logo-original.png`. Replace either displayed logo file to update the header. To replace the poster, overwrite its file or update the image path in `index.html`.

The poster asset has a CSS fallback treatment if it cannot load. Essential event identity and the timer remain readable without the image.

## Timer, recovery, and limits

Both start and end are derived from the configured timestamp and `Date.now()`. The page does not subtract one from a counter, so refreshes, inactive tabs, sleep, and delayed callbacks do not accumulate timer drift. It clamps completed time to zero and triggers completion effects once per page session. Status and completion are derived again after refresh.

Because this is a static browser-only site, the visitor's system clock is the clock source. Changing the system clock can change the displayed countdown. Time zone changes and DST do not change the official instant because the timestamp carries the `+05:30` offset. A trustworthy cross-device clock requires an external time source or backend; an optional public time API can help estimate clock offset, but it can fail offline and should not silently replace the configured event schedule. For a high-stakes public display, configure an authoritative time service and decide its failure policy explicitly.

The website has no local demo timer or administrative controls, so it has no local-storage timer state to corrupt. Missing or invalid event configuration produces a readable schedule error instead of a malformed timer. Missing poster, blocked sound, unsupported fullscreen, disabled canvas, and reduced-motion preferences degrade without preventing the countdown.

## Run locally

Open `index.html` directly in a modern browser, or serve the folder with any static file server. No install or build step is required.

## Deploy on GitHub Pages

1. Commit the files and `assets/hackoverflow-poster.jpeg` to a GitHub repository.
2. Push the desired branch to GitHub.
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select the branch and `/ (root)`, then save.
5. Open the Pages URL and check the poster, responsive layout, and configured schedule.

The same folder can be deployed as-is to Netlify or Vercel static hosting.

## Source backup and rollback

Keep the project in Git. Before editing event details, create a commit or tag for the known-good version. To restore it, check out the last known-good commit and redeploy. Retain the poster source separately if you expect to replace the local asset.

## Manual verification checklist

- Set `startTimestamp` to a few minutes ahead, reload, and confirm the upcoming countdown survives refresh.
- Set it to a few minutes in the past and confirm live status, a 24-hour duration, and advancing progress.
- Set it more than 24 hours in the past and confirm completed status with `00:00:00` after refresh.
- Change the system clock or simulate a long inactive period; the display should recalculate from the timestamp on return.
- Check narrow mobile, landscape, and desktop layouts; enable reduced motion; test sound and fullscreen buttons.
- Temporarily rename the poster asset and confirm the timer remains usable.

The schedule in the live `CONFIG` should be restored after these manual checks. A static page cannot securely administer a shared timer or guarantee clock accuracy when visitor clocks differ.
