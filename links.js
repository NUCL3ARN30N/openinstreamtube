// Runs on websites other than YouTube, once "Links on all websites" is turned on.
// In automatic mode, YouTube links open in Stream Tube without loading YouTube.
(async () => {
  let settings = { ...DEFAULTS };
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    for (const [key, { newValue }] of Object.entries(changes)) settings[key] = newValue ?? DEFAULTS[key];
  });

  function follow(link) {
    if (link.target && link.target !== "_self") window.open(link.href, link.target, "noopener");
    else location.href = link.href;
  }

  window.addEventListener("click", async (e) => {
    if (settings.mode !== "auto" || !e.isTrusted || e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    const link = e.composedPath().find((n) => n instanceof HTMLAnchorElement && n.href);
    const target = link && parseYouTube(link.href);
    if (!target || !settings[KIND_SETTING[target.kind]] || new URL(target.href).hostname.startsWith("music.")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // Rejects when the extension was updated or removed while this page was open
    const res = await chrome.runtime.sendMessage({ type: "open-link", target }).catch(() => null);
    if (!res?.opened) follow(link);
  }, true);

  settings = await chrome.storage.sync.get(DEFAULTS);
})();
