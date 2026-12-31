# Open in Stream Tube

[![GitHub stars](https://img.shields.io/github/stars/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/network/members)
[![GitHub issues](https://img.shields.io/github/issues/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/issues)
[![GitHub license](https://img.shields.io/github/license/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](LICENSE)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Manifest V3](https://img.shields.io/badge/Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)

> Browser extension that opens YouTube links in the Stream Tube desktop app, automatically or after asking

## Screenshots

| Prompt | Popup | Settings |
| :----: | :---: | :------: |
| <img src="screenshots/prompt.png" alt="Prompt asking whether to open the video in Stream Tube" width="300"> | <img src="screenshots/popup.png" alt="Toolbar popup with the mode and the exception for this channel" width="200"> | <img src="screenshots/settings.png" alt="Settings in the toolbar popup" width="200"> |

## Quick Start

First install [Stream Tube](https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop/releases), which registers the `streamtube://` links used here.

| Browser                   | Steps |
| ------------------------- | ----- |
| **Chrome / Edge / Brave** | Download [openinstreamtube-chrome.zip](https://github.com/NUCL3ARN30N/openinstreamtube/releases/latest/download/openinstreamtube-chrome.zip) and unzip it → open `chrome://extensions/` → enable **Developer Mode** → **Load unpacked** → pick the `openinstreamtube-chrome` folder |
| **Firefox** (147+)        | Download [openinstreamtube-firefox.zip](https://github.com/NUCL3ARN30N/openinstreamtube/releases/latest/download/openinstreamtube-firefox.zip) → open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick the zip (Firefox removes it again when it closes) |

The downloads contain only the files the extension needs and are rebuilt automatically whenever the extension changes.

Then open a YouTube video. When the browser asks whether it may open Stream Tube, choose to **always allow** it.

### Signing the Firefox Add-on

Release builds are signed by Mozilla, so they stay installed, once these repository secrets exist. The keys come from [addons.mozilla.org](https://addons.mozilla.org/developers/addon/api/key/).

| Secret           | Value      |
| ---------------- | ---------- |
| `AMO_JWT_ISSUER` | JWT issuer |
| `AMO_JWT_SECRET` | JWT secret |

Mozilla accepts each version once, so raise `version` in `manifest.json` for every signed release.

## Modes

| Mode            | Description                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Ask me**      | Pauses the page and asks whether to open it in Stream Tube (default)                                                |
| **Always open** | Hands YouTube pages over right away. Links clicked on YouTube open in the app while you keep browsing               |
| **Off**         | Does nothing until you use the toolbar button or the right-click menu                                               |

Choosing to stay on YouTube applies to that tab until you close it or press **Resume in this tab** in the popup.

## Link Types

| #  | Type                    | Default |
| -- | ----------------------- | ------- |
| 1  | Videos and live streams | On      |
| 2  | Shorts                  | On      |
| 3  | Playlists               | On      |
| 4  | Channels                | Off     |

## Features

| #  | Feature                   | Description                                                                                                                       |
| -- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1  | **Links on all websites** | Opens YouTube links clicked on any site without loading YouTube first. Optional, needs **Always open** mode                       |
| 2  | **Channel exceptions**    | Always or never open a channel in Stream Tube. Set it in the popup on one of its pages. Ignored while the mode is **Off**         |
| 3  | **Keyboard shortcut**     | `Alt+S` opens the current YouTube page in the app. Change it at `chrome://extensions/shortcuts` or in Firefox's add-on settings   |
| 4  | **Page button**           | A small button on YouTube pages, which can be hidden                                                                              |
| 5  | **Right-click menu**      | "Open link in Stream Tube" on YouTube links on any website                                                                        |
| 6  | **Keeps your place**      | Passes on the timestamp in the link, or the current position if you have already started watching                                 |
| 7  | **Channel handles**       | Looks up the channel ID behind an `@handle`, which Stream Tube needs                                                              |
| 8  | **Close the tab**         | Optionally closes the YouTube tab afterwards. Always allow Stream Tube links in the browser before turning this on                |
| 9  | **Languages**             | English and German, following the browser                                                                                         |

The browser usually asks for permission twice: once for links opened from YouTube, and once for links opened from other websites.

## Permissions

| Permission               | Used for                                                                        |
| ------------------------ | ------------------------------------------------------------------------------- |
| `youtube.com`            | Showing the prompt and looking up channels                                      |
| `storage`                | Saving your settings                                                            |
| `contextMenus`           | The right-click menu entry                                                      |
| `scripting`              | Turning **Links on all websites** on and off                                    |
| All websites (optional)  | Catching YouTube links there. Only requested when you turn that setting on      |

## Requirements

**Browser:** Any modern Chromium-based browser (Chrome, Edge, Brave) 114+, or Firefox 147+  
**App:** [Stream Tube](https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop) (not affiliated with this extension)  
**Server:** None — no data is collected, and the only requests go to YouTube to look up channels  
**Fonts:** Roboto Flex and Playfair Display (OFL 1.1), Material Symbols (Apache 2.0), all bundled  
**Homepage:** [genius-space.org](https://genius-space.org)

---

Badges from [envoy1084/awesome-badges](https://github.com/envoy1084/awesome-badges)
