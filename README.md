<div align="center">
  <img src="docs/images/banner.png" width="640" alt="Push-ups Trainer" />
</div>

<div align="center">

[![Latest version](https://img.shields.io/github/v/release/ilyasbounoua/pushups-trainer?label=latest&style=for-the-badge&labelColor=0D47A1&color=1E88E5)](https://github.com/ilyasbounoua/pushups-trainer/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/ilyasbounoua/pushups-trainer/total?label=downloads&logo=github&style=for-the-badge&labelColor=0D47A1&color=1E88E5)](https://github.com/ilyasbounoua/pushups-trainer/releases)
[![Licence: GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-1E88E5?style=for-the-badge&labelColor=0D47A1)](LICENSE)

</div>

A free and open source Android app that takes you from your first push-up to 100 in a row.

No ads, no account, no server: everything stays on your phone.

## Screenshots

<div align="center">
  <img src="docs/images/home.png" width="31%" alt="Home screen with total push-ups" />
  <img src="docs/images/work.png" width="31%" alt="A set of 25 push-ups" />
  <img src="docs/images/rest.png" width="31%" alt="Rest countdown" />
</div>
<div align="center">
  <img src="docs/images/chart.png" width="31%" alt="Monthly chart" />
  <img src="docs/images/guide.png" width="31%" alt="Warm-up guide" />
  <img src="docs/images/settings.png" width="31%" alt="Themes and alerts" />
</div>

## Download

<div align="center">
  <a href="https://apps.obtainium.imranr.dev/redirect?r=obtainium://add/https://github.com/ilyasbounoua/pushups-trainer"><img src="docs/images/badge-obtainium.png" width="31%" alt="Get it on Obtainium" /></a>
  <a href="https://github.com/ilyasbounoua/pushups-trainer/releases/latest"><img src="docs/images/badge-github.png" width="31%" alt="Get it on GitHub" /></a>

  SHA-256 signature: <code>caba36af4028055407536f32bb47c33d1cb8bcf588ffd05ba263b624b6f5b1ed</code>
</div>

[Obtainium](https://github.com/ImranR98/Obtainium) installs the app from this page and keeps it up to date.

## How it works

1. Take a test: as many push-ups as you can in one go.
2. The result picks one of 12 levels.
3. Follow the plan day by day: a warm-up, then sets with timed rests.
4. Finish the plan with a new test, and move up.

This app gives general training plans, not medical advice. Stop if you feel pain.

## Features

- Guided workouts with sound and vibration
- Big numbers, and a screen that changes colour between work and rest, readable from the floor
- Repetitions adjustable during each set
- Next session based on how hard the workout felt
- Total, daily average, record and level progress
- Log of every test and workout, and a monthly chart
- Workout reminders
- Live rest countdown in a notification, and an alert when the rest ends
- Training and warm-up guides
- Four colour themes
- Data export: JSON, CSV, ZIP

### Planned

- Counting push-ups by touching the screen with your chin

## Development

Built with [Expo](https://expo.dev) and TypeScript.

```sh
npm install
npm run web
```

`npm run web` opens the app in a browser, for quick checks. `npm start` opens it on a phone with Expo Go.

| Command | Use |
|---|---|
| `npm test` | Tests |
| `npm run lint` | Linter |
| `npm run typecheck` | Type check |

The **APK** workflow on GitHub Actions builds, signs and publishes a release for each version tag, such as `v0.2.0`.

## Credits

- [Anton](https://fonts.google.com/specimen/Anton) font, SIL Open Font License 1.1
- [Tabler Icons](https://github.com/tabler/tabler-icons), MIT License
