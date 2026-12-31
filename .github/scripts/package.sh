#!/usr/bin/env bash
# Builds dist/openinstreamtube-chrome.zip and dist/openinstreamtube-firefox.zip
# with only the files the extension needs.
set -euo pipefail
cd "$(dirname "$0")/../.."

name=openinstreamtube
files=(manifest.json background.js content.js links.js shared.js popup.html popup.css popup.js
  prompt.css genius.css fonts.css fonts icons _locales LICENSE)

rm -rf dist
mkdir -p "dist/$name-chrome" "dist/$name-firefox"
cp -r "${files[@]}" "dist/$name-chrome/"
cp -r "${files[@]}" "dist/$name-firefox/"

# Firefox has no extension service workers and serves files from moz-extension://
node - "dist/$name-firefox" <<'JS'
const fs = require("fs");
const dir = process.argv[2];

const manifest = JSON.parse(fs.readFileSync(`${dir}/manifest.json`, "utf8"));
delete manifest.minimum_chrome_version;
manifest.background = { scripts: ["shared.js", "background.js"] };
manifest.browser_specific_settings = {
  gecko: {
    id: "openinstreamtube@genius-space.org",
    strict_min_version: "147.0", // first version with the Navigation API
    update_url: "https://github.com/NUCL3ARN30N/openinstreamtube/releases/latest/download/updates.json",
    data_collection_permissions: { required: ["none"] },
  },
};
fs.writeFileSync(`${dir}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");

const css = fs.readFileSync(`${dir}/fonts.css`, "utf8");
fs.writeFileSync(`${dir}/fonts.css`, css.replaceAll("chrome-extension://", "moz-extension://"));
JS

# Tells signed Firefox installs which version is current
node - "$name" <<'JS'
const fs = require("fs");
const name = process.argv[2];
const { version, browser_specific_settings: { gecko } } =
  JSON.parse(fs.readFileSync(`dist/${name}-firefox/manifest.json`, "utf8"));
const update_link = `https://github.com/NUCL3ARN30N/${name}/releases/latest/download/${name}-firefox.xpi`;
const applications = { gecko: { strict_min_version: gecko.strict_min_version } };
fs.writeFileSync("dist/updates.json",
  JSON.stringify({ addons: { [gecko.id]: { updates: [{ version, update_link, applications }] } } }, null, 2) + "\n");
JS

# Chrome loads an unzipped folder, Firefox loads the zip itself
(cd dist && zip -qr "$name-chrome.zip" "$name-chrome")
(cd "dist/$name-firefox" && zip -qr "../$name-firefox.zip" .)
