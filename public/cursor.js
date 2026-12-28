// A tiny burst of hollow stars wherever you click. The normal cursor is left alone.
(() => {
  if (window.clickStarsReady) return;
  window.clickStarsReady = true;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const STAR =
    "<svg viewBox='0 0 32 32' width='100%' height='100%'><polygon points='16,2 19.7,10.9 29.3,11.7 22,18 24.2,27.3 16,22.3 7.8,27.3 10,18 2.7,11.7 12.3,10.9' fill='none' stroke='#facc15' stroke-width='2.5' stroke-linejoin='round'/></svg>";

  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || reducedMotion.matches) return;

    const turn = Math.random() * Math.PI * 2;

    for (let i = 0; i < 5; i++) {
      const star = document.createElement("span");
      const size = 11 + Math.random() * 6;
      const angle = turn + (Math.PI * 2 * i) / 5;
      const distance = 30 + Math.random() * 16;

      star.innerHTML = STAR;
      star.setAttribute("aria-hidden", "true");
      star.style.cssText = `position:fixed;left:${event.clientX - size / 2}px;top:${event.clientY - size / 2}px;width:${size}px;height:${size}px;pointer-events:none;z-index:2147483647`;
      // Added to <html>, so a page change doesn't cut the burst off.
      document.documentElement.append(star);

      star
        .animate(
          [
            { opacity: 1, transform: "translate(0, 0) rotate(0deg) scale(0.6)" },
            {
              opacity: 0,
              transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(120deg) scale(1)`,
            },
          ],
          { duration: 550, easing: "ease-out" }
        )
        .finished.then(() => star.remove());
    }
  });
})();
