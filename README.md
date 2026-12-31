# Open in Stream Tube

[![GitHub stars](https://img.shields.io/github/stars/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/network/members)
[![GitHub issues](https://img.shields.io/github/issues/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](https://github.com/NUCL3ARN30N/openinstreamtube/issues)
[![GitHub license](https://img.shields.io/github/license/NUCL3ARN30N/openinstreamtube?style=for-the-badge)](LICENSE)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Manifest V3](https://img.shields.io/badge/Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

> Browser extension that opens YouTube links in the Stream Tube desktop app, automatically or after asking

## Screenshots

| Prompt | Opened | Popup |
| :----: | :----: | :---: |
| <img src="screenshots/prompt.png" alt="Prompt asking whether to open the video in Stream Tube" width="300"> | <img src="screenshots/opened.png" alt="Panel shown after the video was opened in Stream Tube" width="300"> | <img src="screenshots/popup.png" alt="Toolbar popup with all settings" width="200"> |

## Quick Start

| #  | Step                                                                                                                                              |
| -- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | Install [Stream Tube](https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop/releases), which registers the `streamtube://` links used here      |
| 2  | Clone or download this repository                                                                                                                 |
| 3  | Open `chrome://extensions/` → enable **Developer Mode** → **Load unpacked** → pick the repository folder                                          |
| 4  | Open a YouTube video. When the browser asks whether it may open Stream Tube, tick **Always allow**                                                |

## Modes

| Mode            | Description                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Ask me**      | Pauses the page and asks whether to open it in Stream Tube (default)                                                |
| **Always open** | Hands YouTube pages over right away. Links clicked on YouTube open in the app while you keep browsing               |
| **Off**         | Does nothing until you use the toolbar button or the right-click menu                                               |

Choosing to stay on YouTube applies to that tab until you close it.

## Link Types

| #  | Type                    | Default |
| -- | ----------------------- | ------- |
| 1  | Videos and live streams | On      |
| 2  | Shorts                  | On      |
| 3  | Playlists               | On      |
| 4  | Channels                | Off     |

## Features

| Feature              | Description                                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| **Keeps your place** | Passes on the timestamp in the link, or the current position if you have already started watching        |
| **Right-click menu** | "Open link in Stream Tube" on YouTube links on any website                                               |
| **Channel handles**  | Looks up the channel ID behind an `@handle`, which Stream Tube needs                                     |
| **Close the tab**    | Optionally closes the YouTube tab afterwards. Tick **Always allow** in the browser before turning this on |

## Permissions

| Permission     | Used for                                                    |
| -------------- | ----------------------------------------------------------- |
| `youtube.com`  | Showing the prompt and looking up channel IDs               |
| `storage`      | Saving your settings                                        |
| `contextMenus` | The right-click menu entry                                  |

## Requirements

**Browser:** Any modern Chromium-based browser (Chrome, Edge, Brave), version 114+  
**App:** [Stream Tube](https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop) (not affiliated with this extension)  
**Server:** None — no data is collected, and the only request goes to YouTube for the channel lookup  
**Fonts:** Roboto Flex and Playfair Display (OFL 1.1), Material Symbols (Apache 2.0), all bundled  
**Homepage:** [genius-space.org](https://genius-space.org)

---

Badges from [envoy1084/awesome-badges](https://github.com/envoy1084/awesome-badges)
