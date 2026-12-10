// Builds every game's privacy policy from one template.
//   node tools/build-privacy.mjs
// Reads tools/privacy/template.html (the policy), tools/privacy/games.json (each game's switches) and
// tools/privacy/shell.html (the page around it), and writes <slug>/privacy.html for each game.
// No packages needed. Cloudflare can run it on every push (Build command: node tools/build-privacy.mjs).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(ROOT, "tools", "privacy");
const template = readFileSync(join(dir, "template.html"), "utf8").replace(/<!--[\s\S]*?-->\s*/, "");
const shell = readFileSync(join(dir, "shell.html"), "utf8");
const { studio, games } = JSON.parse(readFileSync(join(dir, "games.json"), "utf8"));
const SWITCHES = ["ads", "diagnostics", "ageCheck", "notifications", "online", "mobile", "unity", "purchases"];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render(game) {
  for (const k of ["slug", "name", "effective", "about", "covers"]) if (!game[k]) throw new Error(`games.json: ${game.slug || "?"} is missing "${k}"`);
  const flags = {};
  for (const k of SWITCHES) flags[k] = game[k] === true;
  flags.connects = flags.ads || flags.diagnostics || flags.online || flags.unity;
  flags.offline = !flags.connects;

  // 1. conditional blocks, innermost first
  let html = template, prev;
  const IF = /\{\{#if (!?)(\w+)\}\}((?:(?!\{\{#if )[\s\S])*?)\{\{\/if\}\}/;
  do {
    prev = html;
    html = html.replace(IF, (_, not, key, body) => {
      if (!(key in flags)) throw new Error(`template: unknown switch "${key}"`);
      return (not ? !flags[key] : flags[key]) ? body : "";
    });
  } while (html !== prev);
  if (/\{\{[#/]if/.test(html)) throw new Error("template: an {{#if}} block isn't closed");

  // 2. values
  const values = { ...studio, ...game };
  html = html.replace(/\{\{(name|company|email|city|about|covers|effective)\}\}/g, (_, k) => esc(values[k]));

  // 3. number the sections, then fill in references to them
  const nums = {};
  let top = 0, sub = 0;
  html = html.replace(/<h2 data-top="(\w+)">|<h3 data-sub="(\w+)">/g, (_, t, s) => {
    if (t) { top++; sub = 0; nums[t] = String(top); return `<h2 id="${t}">${top}. `; }
    sub++; nums[s] = `${top}.${sub}`; return `<h3 id="${s}">${top}.${sub} `;
  });
  html = html.replace(/\{\{ref:(\w+)\}\}/g, (_, k) => {
    if (!nums[k]) throw new Error(`${game.slug}: the policy refers to section "${k}", which this game doesn't include`);
    return `<a href="#${k}">Section ${nums[k]}</a>`;
  });
  if (/\{\{/.test(html)) throw new Error(`${game.slug}: unfilled placeholder: ${html.match(/\{\{[^}]*\}\}/)[0]}`);
  html = html.replace(/\n\s*\n+/g, "\n").replace(/<ul>\s*<\/ul>/g, "");

  return shell
    .replaceAll("{{TITLE}}", `${esc(game.name)} Privacy Policy`)
    .replaceAll("{{DESC}}", `How ${esc(game.name)} handles your information.`)
    .replaceAll("{{URL}}", `${studio.site}/${game.slug}/privacy`)
    .replaceAll("{{NAME}}", esc(game.name))
    .replace("{{POLICY}}", html.trim());
}

for (const g of games) {
  const out = join(ROOT, g.slug, "privacy.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, render(g));
  console.log(`privacy: wrote ${g.slug}/privacy.html`);
}
