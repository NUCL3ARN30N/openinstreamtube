// Chrome runs this as a service worker; the Firefox manifest loads shared.js itself.
if (typeof importScripts === "function") importScripts("shared.js");

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "open-link",
      title: "Open link in Stream Tube",
      contexts: ["link"],
      targetUrlPatterns: ["*://*.youtube.com/*", "*://youtube.com/*", "*://youtu.be/*"],
    });
  });
  syncLinkScript();
});

/** Runs links.js on other websites for as long as the optional access is granted. */
async function syncLinkScript() {
  const granted = await chrome.permissions.contains(ALL_SITES);
  const [registered] = await chrome.scripting.getRegisteredContentScripts({ ids: ["links"] });
  if (granted && !registered) {
    await chrome.scripting.registerContentScripts([{
      id: "links",
      matches: ALL_SITES.origins,
      excludeMatches: chrome.runtime.getManifest().host_permissions,
      js: ["shared.js", "links.js"],
      runAt: "document_start",
    }]);
  } else if (!granted && registered) {
    await chrome.scripting.unregisterContentScripts({ ids: ["links"] });
  }
}
chrome.permissions.onAdded.addListener(syncLinkScript);
chrome.permissions.onRemoved.addListener(syncLinkScript);

async function fetchYouTube(path) {
  const res = await fetch("https://www.youtube.com/" + path, { credentials: "include", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
  return res;
}

/** Reads ID and name from a channel page; `path` is "@handle", "channel/UC…", "c/…" or "user/…". */
async function readChannelPage(path) {
  const html = await (await fetchYouTube(path)).text();
  const id = html.match(/"externalId":"(UC[\w-]{22})"/)?.[1];
  if (!id) throw new Error("Channel ID not found");
  const name = html.match(/"channelMetadataRenderer":\{"title":("(?:[^"\\]|\\.)*")/)?.[1];
  return { id, name: name ? JSON.parse(name) : path };
}

/** The channel a target belongs to, as { id, name }. */
async function findChannel(target) {
  const key = `${target.kind}:${target.id}`;
  const cached = (await chrome.storage.session.get(key))[key];
  if (cached) return cached;

  let path = target.id;
  if (target.kind !== "channel") {
    const page = target.kind === "playlist" ? "playlist?list=" : "watch?v=";
    const url = encodeURIComponent("https://www.youtube.com/" + page + target.id);
    const info = await (await fetchYouTube("oembed?format=json&url=" + url)).json();
    path = parseYouTube(info.author_url)?.id;
    if (!path) throw new Error("Channel not found");
  }
  const channel = await readChannelPage(path);
  await chrome.storage.session.set({ [key]: channel });
  return channel;
}

/** Stream Tube only understands /channel/UC… links, so look the ID up for @handles. */
async function resolveHref(target) {
  if (target.kind !== "channel" || target.id.startsWith("channel/")) return target.href;
  return "https://www.youtube.com/channel/" + (await findChannel(target)).id;
}

/**
 * Launches the app from a tab on any website. Browsers tie "Always allow" to whoever
 * opens the link, here the extension, so allowing it once covers every website.
 */
async function openFromTab(target, tab) {
  try {
    await chrome.tabs.update(tab.id, { url: appLink(await resolveHref(target)) });
    return true;
  } catch (e) {
    console.warn("Could not open the link in Stream Tube:", e);
    return false;
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const target = parseYouTube(info.linkUrl);
  if (target && tab) openFromTab(target, tab);
});

/** A click caught by links.js, which may still run in open tabs after access was removed. */
async function openLink(target, tab) {
  if (!(await chrome.permissions.contains(ALL_SITES))) return false;
  if ((await channelRule(await loadSettings(), target, findChannel)) === "never") return false;
  return openFromTab(target, tab);
}

chrome.commands.onCommand.addListener((command, tab) => {
  // Rejects on pages without the content script, which is every page but YouTube
  if (command === "open-page" && tab) chrome.tabs.sendMessage(tab.id, { type: "open" }).catch(() => {});
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === "resolve") {
    resolveHref(msg.target).then((href) => reply({ href }), () => reply({}));
    return true;
  }
  if (msg.type === "channel") {
    findChannel(msg.target).then(reply, () => reply(null));
    return true;
  }
  if (msg.type === "open-link") {
    openLink(msg.target, sender.tab).then((opened) => reply({ opened }));
    return true;
  }
  if (msg.type === "close-tab" && sender.tab) chrome.tabs.remove(sender.tab.id);
});
