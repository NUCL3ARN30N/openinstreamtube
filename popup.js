const HINTS = {
  ask: "Asks before a YouTube page opens in Stream Tube.",
  auto: "YouTube pages open in Stream Tube right away.",
  off: "Nothing happens unless you use the button above or the right-click menu.",
};
const PAGE_LABEL = { video: "Open this video", short: "Open this Short", playlist: "Open this playlist", channel: "Open this channel" };

const inputs = [...document.querySelectorAll("input[name]")];

function showMode(mode) {
  document.getElementById("modeHint").textContent = HINTS[mode];
  document.getElementById("kinds").disabled = mode === "off";
}

(async () => {
  const settings = await chrome.storage.sync.get(DEFAULTS);
  for (const input of inputs) {
    if (input.type === "radio") input.checked = input.value === settings.mode;
    else input.checked = settings[input.name];
    input.addEventListener("change", () => {
      chrome.storage.sync.set({ [input.name]: input.type === "radio" ? input.value : input.checked });
      if (input.name === "mode") showMode(input.value);
    });
  }
  showMode(settings.mode);

  // The permission itself is the setting; the background script reacts to it.
  const allSites = document.getElementById("allSites");
  allSites.checked = await chrome.permissions.contains(ALL_SITES);
  allSites.addEventListener("change", async () => {
    if (allSites.checked) allSites.checked = await chrome.permissions.request(ALL_SITES);
    else await chrome.permissions.remove(ALL_SITES);
  });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  // Rejects on pages without the content script, which is every page but YouTube
  const page = await chrome.tabs.sendMessage(tab.id, { type: "page" }).catch(() => null);
  if (!page?.target) return;

  const resume = document.getElementById("resume");
  resume.hidden = !page.staying || settings.mode === "off";
  resume.addEventListener("click", async () => {
    await chrome.tabs.sendMessage(tab.id, { type: "resume" }).catch(() => {});
    window.close();
  });

  const open = document.getElementById("open");
  document.getElementById("openLabel").textContent = PAGE_LABEL[page.target.kind];
  open.disabled = false;
  open.addEventListener("click", async () => {
    await chrome.tabs.sendMessage(tab.id, { type: "open" }).catch(() => {});
    window.close();
  });
})();
