// Shared by the content script, the service worker and the popup.
const APP_URL = "https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop";

const DEFAULTS = {
  mode: "ask", // "ask" | "auto" | "off"
  videos: true,
  shorts: true,
  playlists: true,
  channels: false,
  closeTab: false,
  showButton: true,
};

/** Optional access that lets links.js run on other websites. */
const ALL_SITES = { origins: ["*://*/*"] };

const KIND_SETTING = { video: "videos", short: "shorts", playlist: "playlists", channel: "channels" };

/** What a YouTube URL points to, or null when Stream Tube has no page for it. */
function parseYouTube(href) {
  let url;
  try { url = new URL(href); } catch { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const path = url.pathname;
  const isId = (id) => /^[\w-]{11}$/.test(id || "");
  const found = (kind, id) => ({ kind, id, href: url.href });

  if (host === "youtu.be") {
    const id = path.split("/")[1];
    return isId(id) ? found("video", id) : null;
  }
  if (host !== "youtube.com") return null;

  if (path === "/watch") {
    const id = url.searchParams.get("v");
    return isId(id) ? found("video", id) : null;
  }
  const media = path.match(/^\/(shorts|live)\/([\w-]{11})(?:\/|$)/);
  if (media) return found(media[1] === "shorts" ? "short" : "video", media[2]);
  if (path === "/playlist") {
    const id = url.searchParams.get("list");
    return id ? found("playlist", id) : null;
  }
  const channel = path.match(/^\/(@[^/]+|(?:channel|c|user)\/[^/]+)/);
  return channel ? found("channel", channel[1]) : null;
}

/** The streamtube:// link the desktop app registers itself for. */
function appLink(href) {
  return "streamtube://open?url=" + encodeURIComponent(href);
}
