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
});

/** Stream Tube only understands /channel/UC… links, so look the ID up for @handles. */
async function resolveHref(target) {
  if (target.kind !== "channel" || target.id.startsWith("channel/")) return target.href;
  const res = await fetch("https://www.youtube.com/" + target.id, { signal: AbortSignal.timeout(8000) });
  const id = (await res.text()).match(/"externalId":"(UC[\w-]{22})"/)?.[1];
  if (!id) throw new Error("Channel ID not found");
  return "https://www.youtube.com/channel/" + id;
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const target = parseYouTube(info.linkUrl);
  if (!target || !tab) return;
  try {
    await chrome.tabs.update(tab.id, { url: appLink(await resolveHref(target)) });
  } catch (e) {
    console.warn("Could not open the link in Stream Tube:", e);
  }
});

chrome.commands.onCommand.addListener((command, tab) => {
  // Rejects on pages without the content script, which is every page but YouTube
  if (command === "open-page" && tab) chrome.tabs.sendMessage(tab.id, { type: "open" }).catch(() => {});
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === "resolve") {
    resolveHref(msg.target).then((href) => reply({ href }), () => reply({}));
    return true;
  }
  if (msg.type === "close-tab" && sender.tab) chrome.tabs.remove(sender.tab.id);
});
