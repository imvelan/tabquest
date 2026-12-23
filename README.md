# TabQuest: Open Source Browser Extension

TabQuest is a productivity-focused **Open Source Browser Extension** designed to help you manage bookmarks, tasks, and notes with a clean and customizable interface.

[![Chrome](https://img.shields.io/badge/Chrome-Web_Store-blue?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/tabquest-new-tab-for-prod/ccghcponodnglklmafecngphpilfijpd)
[![Firefox](https://img.shields.io/badge/Firefox-Add--ons-orange?logo=firefox-browser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/tabquest-productivity-tool/)
[![Edge](https://img.shields.io/badge/Edge-Add--ons-0078D7?logo=microsoft-edge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/tabquest-new-tab-for-pr/hjholpkdddnhaimhjmcfllmfmcihnhdb)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Better Stack Badge](https://uptime.betterstack.com/status-badges/v1/monitor/2hh66.svg)](https://tabquest.betteruptime.com)

<div align="center">
  <img src=".github/assets/preview.png" alt="TabQuest Preview" width="100%" />
</div>

## Getting Started

First, install dependencies:
```bash
  pnpm install
```

To start the development server:
```bash
  pnpm dev
```

## Build

To create a production build for Chrome, Firefox, or Edge:

```bash
  pnpm build
```

Individual platform builds:
```bash
  pnpm build:chrome
  pnpm build:firefox_edge
```

## Features

- <b>Bookmarks Management</b>: Save, organize, and search bookmarks effortlessly.

- <b>Tasks (Todos)</b>: Keep track of your to-dos with a simple and intuitive interface.

- <b>Notes and Code Snippets</b>: Create and search notes, with support for code snippets.

- <b>Customizable Home Page</b>: Personalize your home page for quick access to your favorite sites and social media.

- <b>Dynamic Themes & Fluid Design</b>: Pick curated or custom accent colors, upload or link a background image, and switch to a glassmorphic fluid style.

- <b>Typography & Adaptive Layout</b>: Switch between Anthropic Sans, Anthropic Serif, Anthropic Mono, and classic Outfit typography. The layout scales smoothly across laptops, desktops, ultrawides, and 4K displays.

- <b>Pill Search & Integrated Engines</b>: Search with Google, DuckDuckGo, Bing, Brave, or YouTube from a capsule-shaped search bar, and set your preferred engine in Settings.

- <b>Live Weather & Clock</b>: See real-time temperature, conditions, and humidity, and switch between digital and analog clocks with one click.

- <b>Personal Greeting & Quick Launch</b>: Display a personalized greeting, open quick shortcuts to Google apps, and launch AI tools such as ChatGPT, Claude, and Gemini instantly.

- <b>Clean, Professional UI</b>: Enjoy a consistent and visually appealing interface.

## Tech Stack

**Client:** React, Redux, TailwindCSS, Vite, Framer-motion
**Backend (Val Town):** [Weather API](https://www.val.town/x/TabQuest/weatherAPI)

## External APIs

TabQuest leverages public and custom APIs to provide dynamic features:
- **Weather API**: Powered by a custom [Val Town](https://www.val.town/x/TabQuest/weatherAPI) endpoint that aggregates weather data. The backend code is open-source and unlisted for transparency.
- **Favicon Service**: Uses Google's S2 favicon service for bookmark icons.
- **Feedback**: Integrated via a custom Google Apps Script.

## Typography Attribution

The Anthropic Sans, Anthropic Serif, and Anthropic Mono variable fonts are bundled from [matthieuhuguet/anthropic-fonts](https://github.com/matthieuhuguet/anthropic-fonts) and remain the intellectual property of Anthropic. See [`public/fonts/README.md`](public/fonts/README.md) for details.

## Contributing

Please read our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md) to learn how you can help!

## License

This project is licensed under the [MIT License](LICENSE).
