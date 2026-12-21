import { wishes } from "../data/wishes";

let overlay: HTMLDivElement | null = null;
let lastWish = "";

function pickWish() {
  // Avoid showing the same wish twice in a row.
  const choices = wishes.length > 1 ? wishes.filter((w) => w !== lastWish) : wishes;
  lastWish = choices[Math.floor(Math.random() * choices.length)] ?? "";
  return lastWish;
}

function closeWish() {
  const current = overlay;
  if (!current) return;
  overlay = null;
  current
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" })
    .finished.then(() => {
      current.remove();
      document.querySelector<HTMLElement>("#spawn-star")?.focus({ preventScroll: true });
    });
}

function openWish() {
  if (overlay) return;

  overlay = document.createElement("div");
  overlay.className = "wish-overlay";
  overlay.tabIndex = -1;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-label", "Your wish");
  overlay.innerHTML = `
    <svg class="wish-star" viewBox="0 0 100 100" aria-hidden="true">
      <polygon points="50.0,3.0 62.4,32.9 94.7,35.5 70.1,56.5 77.6,88.0 50.0,71.2 22.4,88.0 29.9,56.5 5.3,35.5 37.6,32.9" fill="none" stroke="#facc15" stroke-width="2" stroke-linejoin="round" />
    </svg>
    <p class="wish-message"></p>
    <p class="wish-hint">click anywhere to close</p>`;
  overlay.querySelector(".wish-message")!.textContent = pickWish();
  overlay.addEventListener("click", closeWish);
  document.body.append(overlay);
  overlay.focus({ preventScroll: true });

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: "both" });

  overlay.querySelector(".wish-star")!.animate(
    still
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: "scale(0) rotate(-180deg)" },
          { opacity: 1, transform: "scale(1.25) rotate(10deg)", offset: 0.75 },
          { opacity: 1, transform: "scale(1) rotate(0deg)" },
        ],
    { duration: 900, delay: 500, easing: "ease-out", fill: "both" }
  );

  overlay.querySelectorAll("p").forEach((line, i) => {
    line.animate(
      [
        { opacity: 0, transform: still ? "none" : "translateY(14px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700, delay: 1300 + i * 800, fill: "both" }
    );
  });
}

document.addEventListener("click", (event) => {
  if ((event.target as HTMLElement).closest("#spawn-star")) openWish();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeWish();
});

// Leaving the page (for example with Back) removes the overlay, so reset.
document.addEventListener("astro:before-swap", () => {
  overlay?.remove();
  overlay = null;
});
