// Yellow cursor with little star dots orbiting it (mouse users only).
(() => {
  if (window.cursorReady || !matchMedia("(pointer: fine)").matches) return;
  window.cursorReady = true;

  const svg = (shape) =>
    `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'>${shape}</svg>`
    )}")`;

  const arrow = svg(
    "<path d='M3 2L3 25L9.5 19L14 29L19 27L14.5 17.5L23 17Z' fill='#facc15' stroke='#090909' stroke-width='2.5' stroke-linejoin='round'/>"
  );
  const star = svg(
    "<polygon points='16,2 19.7,10.9 29.3,11.7 22,18 24.2,27.3 16,22.3 7.8,27.3 10,18 2.7,11.7 12.3,10.9' fill='#facc15' stroke='#090909' stroke-width='2' stroke-linejoin='round'/>"
  );

  // Added to <html>, so page changes don't remove them.
  const style = document.createElement("style");
  style.textContent = `
    html, body { cursor: ${arrow} 3 2, auto !important; }
    a, button, input[type="range"], .wish-overlay { cursor: ${star} 16 16, pointer !important; }
  `;
  document.documentElement.append(style);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;left:0;top:0;width:90px;height:90px;pointer-events:none;z-index:2147483647;display:none";
  document.documentElement.append(canvas);

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.height = 90 * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);

  // Change the count, distance, speed or size here.
  const dots = Array.from({ length: 7 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 7,
    radius: 18 + (i % 3) * 7,
    speed: 1.2 + (i % 3) * 0.5,
    size: 1 + (i % 2),
  }));

  function draw(time) {
    ctx.clearRect(0, 0, 90, 90);
    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 6;
    for (const dot of dots) {
      const angle = dot.angle + (time / 1000) * dot.speed;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time / 250 + dot.angle * 3);
      ctx.beginPath();
      ctx.arc(45 + Math.cos(angle) * dot.radius, 45 + Math.sin(angle) * dot.radius, dot.size, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  document.addEventListener("pointermove", (event) => {
    canvas.style.display = "block";
    // Centred on the middle of the arrow rather than its tip.
    canvas.style.transform = `translate(${event.clientX + 8 - 45}px, ${event.clientY + 12 - 45}px)`;
  });
  document.documentElement.addEventListener("mouseleave", () => {
    canvas.style.display = "none";
  });
})();
