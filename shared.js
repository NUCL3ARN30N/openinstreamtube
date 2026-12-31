// Shared by the content script, the service worker and the popup.
const APP_URL = "https://github.com/Avaneesh-Inamdar/Stream-Tube-Desktop";

const t = (key, ...values) => chrome.i18n.getMessage(key, values);

/** A message with DOM nodes in place of $1, as a list for Element.append(). */
function tNodes(key, node) {
  const [before, after] = t(key, "\n").split("\n");
  return [before, node, after];
}

const DEFAULTS = {
  mode: "ask", // "ask" | "auto" | "off"
  videos: true,
  shorts: true,
  playlists: true,
  channels: false,
  closeTab: false,
  showButton: true,
};

/** Channel exceptions are stored next to the settings, as "ch:UC…": { name, rule }. */
const CHANNEL_PREFIX = "ch:";

async function loadSettings() {
  return { ...DEFAULTS, ...(await chrome.storage.sync.get(null)) };
}

function applyChanges(settings, changes) {
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (newValue !== undefined) settings[key] = newValue;
    else if (key in DEFAULTS) settings[key] = DEFAULTS[key];
    else delete settings[key];
  }
}

const hasExceptions = (settings) => Object.keys(settings).some((key) => key.startsWith(CHANNEL_PREFIX));

/**
 * The exception for the target's channel: "always", "never" or undefined.
 * `find` looks the channel up; without an answer within 2 seconds there is no exception.
 */
async function channelRule(settings, target, find) {
  if (!hasExceptions(settings)) return undefined;
  const timeout = new Promise((done) => setTimeout(done, 2000));
  const channel = await Promise.race([find(target).catch(() => null), timeout]);
  return channel?.id && settings[CHANNEL_PREFIX + channel.id]?.rule;
}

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
