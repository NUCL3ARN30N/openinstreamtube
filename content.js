(async () => {
  // Set once you choose to stay on YouTube; lasts as long as the tab.
  const STAY_KEY = "open-in-stream-tube:stay";
  const staying = () => sessionStorage.getItem(STAY_KEY) === "1";

  let settings = { ...DEFAULTS };
  let current = null; // key of the page that was handled last
  let panel = null;
  let pageButton = null;
  let holding = false;
  let launchFrame = null;
  const held = new Set(); // media this script paused, to resume on release

  const keyOf = (t) => t && `${t.kind}:${t.id}`;
  const isThisPage = (t) => keyOf(t) === keyOf(parseYouTube(location.href));
  const wanted = (t) => !!t && settings.mode !== "off" && settings[KIND_SETTING[t.kind]] && !staying();

  // ---- Playback: keep the page silent while the panel is open ----

  function pause(media) {
    held.add(media);
    media.pause();
  }

  document.addEventListener("play", (e) => { if (holding) pause(e.target); }, true);

  function hold() {
    holding = true;
    document.querySelectorAll("video, audio").forEach((m) => { if (!m.paused) pause(m); });
  }

  function release() {
    if (!holding) return;
    holding = false;
    const v = mainVideo();
    if (held.has(v)) v.play().catch(() => {});
    held.clear();
  }

  function mainVideo() {
    return document.querySelector("ytd-reel-video-renderer[is-active] video, #movie_player video, video");
  }

  // ---- Hand-over to the app ----

  /** Opens the target in Stream Tube. False when a channel could not be looked up. */
  async function launch(target) {
    let { href } = target;
    if (target.kind === "channel") {
      ({ href } = await chrome.runtime.sendMessage({ type: "resolve", target }));
      if (!href) return false;
    } else if (isThisPage(target) && target.kind !== "playlist") {
      // continue where the browser left off; ads have their own clock
      const v = mainVideo();
      const ad = document.querySelector("#movie_player.ad-showing");
      if (v && !ad && v.currentTime > 5 && !(v.duration - v.currentTime < 5)) {
        const url = new URL(href);
        url.searchParams.set("t", Math.floor(v.currentTime) + "s");
        href = url.href;
      }
    }
    // Navigating the page itself would abort it while it is still loading,
    // so the link is opened from a hidden frame.
    if (!launchFrame?.isConnected) {
      launchFrame = el("iframe", { hidden: true });
      document.documentElement.append(launchFrame);
    }
    launchFrame.contentWindow.location.href = appLink(href);
    return true;
  }

  async function handOver(target) {
    hold();
    if (!(await launch(target))) {
      showPanel("failed", target);
      return;
    }
    showPanel("opened", target);
    if (settings.closeTab && isThisPage(target)) {
      setTimeout(() => chrome.runtime.sendMessage({ type: "close-tab" }), 1500);
    }
  }

  // ---- Panel ----

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }
  const icon = (name) => el("span", { className: "msr", ariaHidden: "true", textContent: name });

  function closePanel() {
    panel?.remove();
    panel = null;
    updatePageButton();
  }

  /** Puts `node` on the page in a closed shadow root, isolated from YouTube's styles. */
  function mount(hostName, node, onReady) {
    const host = el(hostName);
    const root = host.attachShadow({ mode: "closed" });
    const sheets = ["genius.css", "prompt.css"].map((file) =>
      el("link", { rel: "stylesheet", href: chrome.runtime.getURL(file) }));
    const loaded = Promise.all(sheets.map((s) => new Promise((done) => { s.onload = s.onerror = done; })));
    root.append(...sheets, node);
    document.documentElement.append(host);
    loaded.then(() => { if (host.isConnected) onReady(); });
    return host;
  }

  /** The small button on pages Stream Tube can open, while no panel is in the way. */
  function updatePageButton() {
    const show = settings.showButton && !panel && !!parseYouTube(location.href);
    if (!show) {
      pageButton?.remove();
      pageButton = null;
    } else if (!pageButton) {
      const button = el("button", { className: "btn filled ripple page-button", type: "button", hidden: true },
        icon("play_arrow"), "Open in Stream Tube");
      button.addEventListener("click", () => {
        const target = parseYouTube(location.href);
        if (target) handOver(target);
      });
      pageButton = mount("open-in-stream-tube-button", button, () => { button.hidden = false; });
    }
  }

  function dismiss() {
    closePanel();
    release();
  }

  function stay(target) {
    sessionStorage.setItem(STAY_KEY, "1");
    dismiss();
    if (!isThisPage(target)) location.href = target.href;
  }

  function showPanel(state, target) {
    closePanel();
    hold();
    const noun = { video: "video", short: "Short", playlist: "playlist", channel: "channel" }[target.kind];
    // the link was clicked on another YouTube page, which is still there to browse
    const browsing = !isThisPage(target);
    const remember = el("input", { type: "checkbox" });

    const keepBrowsing = state === "opened" && browsing;
    const open = el("button", { className: "btn filled ripple", type: "button" },
      icon(keepBrowsing ? "check" : "play_arrow"),
      keepBrowsing ? "Keep browsing" : { ask: "Open in Stream Tube", opened: "Open again", failed: "Try again" }[state]);
    open.addEventListener("click", () => {
      if (keepBrowsing) return dismiss();
      if (remember.checked) chrome.storage.sync.set({ mode: "auto" });
      handOver(target);
    });

    const stayButton = el("button", { className: "btn outlined ripple", type: "button" },
      state === "ask" ? "Stay on YouTube" : "Use YouTube instead");
    stayButton.addEventListener("click", () => {
      if (remember.checked) chrome.storage.sync.set({ mode: "off" });
      stay(target);
    });

    const title = el("h2", { id: "title" });
    const text = el("p");
    if (state === "ask") {
      title.append(`Open this ${noun} in `, el("span", { className: "accent", textContent: "Stream Tube" }), "?");
      text.textContent = "If you stay on YouTube, you won't be asked again in this tab.";
    } else if (state === "opened") {
      title.append("Opened in ", el("span", { className: "accent", textContent: "Stream Tube" }));
      text.textContent = browsing ? "You can keep browsing here." : "This tab stays paused.";
    } else {
      title.append("Couldn't open this channel");
      text.textContent = "Its channel ID could not be looked up on YouTube.";
    }

    const dialog = el("dialog", {},
      el("div", { className: "logo" }, el("span", { className: "logo-icon" }, icon("play_arrow"))),
      title, text,
      el("div", { className: "actions" }, open, stayButton));
    dialog.setAttribute("aria-labelledby", "title");
    if (state === "ask") dialog.append(el("label", { className: "remember" }, remember, "Remember my choice"));
    if (state === "opened") {
      dialog.append(el("p", { className: "note" }, "Nothing happened? Allow the browser's prompt, or ",
        el("a", { className: "link", href: APP_URL, target: "_blank", rel: "noopener", textContent: "install Stream Tube" }), "."));
    }
    dialog.addEventListener("close", () => { browsing ? dismiss() : stay(target); }); // Escape

    panel = mount("open-in-stream-tube", dialog, () => dialog.showModal());
    // YouTube's keyboard shortcuts must not react to keys pressed in the panel
    for (const type of ["keydown", "keyup", "keypress"]) panel.addEventListener(type, (e) => e.stopPropagation());
    updatePageButton();
  }

  // ---- Deciding what to do with a page ----

  const ruleFor = (target) =>
    channelRule(settings, target, (t) => chrome.runtime.sendMessage({ type: "channel", target: t }));

  /** `revisit`: reached by reload or back/forward, so don't launch the app again unasked. */
  async function handlePage(revisit) {
    const target = parseYouTube(location.href);
    if (keyOf(target) === current) return;
    current = keyOf(target);
    closePanel();
    if (!wanted(target)) return release();
    hold(); // while the channel is looked up
    const rule = await ruleFor(target);
    if (keyOf(target) !== current) return; // navigated on in the meantime
    if (rule === "never") release();
    else if (settings.mode === "ask" && rule !== "always") showPanel("ask", target);
    else if (revisit) showPanel("opened", target);
    else handOver(target);
  }

  // Automatic mode: links clicked on YouTube open in the app without leaving the page.
  document.addEventListener("click", async (e) => {
    if (settings.mode !== "auto" || !e.isTrusted || e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    const link = e.composedPath().find((n) => n instanceof HTMLAnchorElement && n.href);
    const target = link && parseYouTube(link.href);
    // same video (chapters, timestamps) or tabs of the same channel: leave to YouTube
    if (!wanted(target) || isThisPage(target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if ((await ruleFor(target)) === "never") location.href = target.href;
    else handOver(target);
  }, true);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    applyChanges(settings, changes);
    updatePageButton();
  });

  // Popup, keyboard shortcut: open the current page on request, whatever the mode is.
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    const target = parseYouTube(location.href);
    if (msg.type === "page") reply({ target, staying: staying() });
    if (msg.type === "resume") {
      sessionStorage.removeItem(STAY_KEY);
      current = null;
      handlePage(false);
    }
    if (msg.type === "open" && target) handOver(target);
  });

  settings = await loadSettings();

  // Wait until the tab is really looked at: not prerendered, not in the background.
  if (document.prerendering) {
    await new Promise((done) => document.addEventListener("prerenderingchange", done, { once: true }));
  }
  if (document.visibilityState === "hidden") {
    if (wanted(parseYouTube(location.href))) hold();
    await new Promise((done) => document.addEventListener("visibilitychange", done, { once: true }));
  }

  const type = performance.getEntriesByType("navigation")[0]?.type;
  handlePage(type === "reload" || type === "back_forward");
  navigation.addEventListener("currententrychange", (e) => handlePage(e.navigationType === "traverse"));
})();
