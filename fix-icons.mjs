// Run once from your project folder:  node fix-icons.mjs
// Swaps emoji-prone symbols (arrow, play, pause) for drawn SVG icons.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const icon = (inside) =>
  `<svg viewBox='0 0 16 16' width='1em' height='1em' aria-hidden='true' style='display:inline-block;vertical-align:-0.12em'>${inside}</svg>`;

const arrow = icon("<path d='M4 12L12 4M5.5 4H12V10.5' fill='none' stroke='currentColor' stroke-width='1.6'/>");
const play = icon("<path d='M4 2.5L13.5 8L4 13.5Z' fill='currentColor'/>");
const pause = icon("<path d='M3.5 2.5H6.5V13.5H3.5ZM9.5 2.5H12.5V13.5H9.5Z' fill='currentColor'/>");

const swap = (text) =>
  text.replace(/\u2197[\uFE0E\uFE0F]?/g, arrow).replace(/\u25B6[\uFE0E\uFE0F]?/g, play);

let changed = 0;

function save(file, before, after) {
  if (before === after) return;
  writeFileSync(file, after);
  console.log("updated", file);
  changed++;
}

for (const folder of ["src/pages", "src/layouts"]) {
  for (const name of readdirSync(folder).filter((n) => n.endsWith(".astro"))) {
    const file = `${folder}/${name}`;
    const text = readFileSync(file, "utf8");
    save(file, text, swap(text));
  }
}

// The player sets its icon from the script, so that needs to insert SVG too.
const player = "src/scripts/music-player.ts";
const text = readFileSync(player, "utf8");
save(
  player,
  text,
  text.replace(
    /icon\.textContent = playing \? "[^"]*" : "[^"]*";/,
    () => `icon.innerHTML = playing ? "${pause}" : "${play}";`
  )
);

console.log(changed ? `Done: ${changed} file(s) changed.` : "Nothing to change.");
