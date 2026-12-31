document.documentElement.lang = chrome.i18n.getUILanguage();
document.title = t("extName");
document.querySelector("h1").append(...tNodes("heading",
  Object.assign(document.createElement("span"), { className: "accent", textContent: "Stream Tube" })));
for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t(node.dataset.i18n);

const toggle = document.getElementById("toggle");
function showSettings(show) {
  document.getElementById("main").hidden = show;
  document.getElementById("settings").hidden = !show;
  toggle.firstElementChild.textContent = show ? "arrow_back" : "settings";
  toggle.ariaLabel = toggle.title = t(show ? "back" : "settings");
}
toggle.addEventListener("click", () => showSettings(document.getElementById("settings").hidden));
showSettings(false);

const inputs = [...document.querySelectorAll("input[name]:not([name=rule])")];

function showMode(mode) {
  document.getElementById("modeHint").textContent = t("hint_" + mode);
  document.getElementById("kinds").disabled = mode === "off";
}

function showExceptions(settings) {
  const keys = Object.keys(settings).filter((key) => key.startsWith(CHANNEL_PREFIX))
    .sort((a, b) => settings[a].name.localeCompare(settings[b].name));
  document.getElementById("exceptions").hidden = !keys.length;
  document.querySelector("#exceptions ul").replaceChildren(...keys.map((key) => {
    const { name, rule } = settings[key];
    const item = document.createElement("li");
    const part = (tag, className, text) =>
      item.appendChild(Object.assign(document.createElement(tag), { className, textContent: text }));
    part("span", "name", name).title = name;
    part("span", "rule", t("rule_" + rule));
    const remove = part("button", "icon-btn", "");
    remove.type = "button";
    remove.ariaLabel = t("removeException", name);
    remove.append(Object.assign(document.createElement("span"), { className: "msr", ariaHidden: "true", textContent: "close" }));
    remove.addEventListener("click", () => chrome.storage.sync.remove(key));
    return item;
  }));
}

/** Lets you pick the exception for the channel of the page in this tab. */
async function showChannel(settings, target) {
  const channel = await chrome.runtime.sendMessage({ type: "channel", target }).catch(() => null);
  if (!channel) return;
  const key = CHANNEL_PREFIX + channel.id;
  const radios = [...document.querySelectorAll("[name=rule]")];
  const update = () => { for (const radio of radios) radio.checked = radio.value === (settings[key]?.rule ?? ""); };
  update();
  chrome.storage.onChanged.addListener(update);
  for (const radio of radios) {
    radio.addEventListener("change", () => radio.value
      ? chrome.storage.sync.set({ [key]: { name: channel.name, rule: radio.value } })
      : chrome.storage.sync.remove(key));
  }
  document.getElementById("channelName").textContent = channel.name;
  document.getElementById("channel").hidden = false;
}

(async () => {
  const settings = await loadSettings();
  for (const input of inputs) {
    if (input.type === "radio") input.checked = input.value === settings.mode;
    else input.checked = settings[input.name];
    input.addEventListener("change", () => {
      chrome.storage.sync.set({ [input.name]: input.type === "radio" ? input.value : input.checked });
      if (input.name === "mode") showMode(input.value);
    });
  }
  showMode(settings.mode);
  showExceptions(settings);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    applyChanges(settings, changes);
    showExceptions(settings);
  });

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

  showChannel(settings, page.target);

  const resume = document.getElementById("resume");
  resume.hidden = !page.staying || settings.mode === "off";
  resume.addEventListener("click", async () => {
    await chrome.tabs.sendMessage(tab.id, { type: "resume" }).catch(() => {});
    window.close();
  });

  const open = document.getElementById("open");
  document.getElementById("openLabel").textContent = t("open_" + page.target.kind);
  open.disabled = false;
  open.addEventListener("click", async () => {
    await chrome.tabs.sendMessage(tab.id, { type: "open" }).catch(() => {});
    window.close();
  });
})();
