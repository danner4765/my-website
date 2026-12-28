// A slow, sparse version of the home page star shower, for the other pages.
(() => {
  if (window.ambientStarsReady || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.ambientStarsReady = true;

  const RATE = 2.5; // new stars per second (home page: 35)
  const FADE = 0.12; // higher means stars disappear sooner
  const BRIGHTNESS = 0.5; // 0 to 1

  // Attached to <html> so it carries on across page changes.
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:0";
  document.documentElement.append(canvas);
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function makeStar(anywhere) {
    const speed = 0.7 + Math.random() * 1.1; // home page: 2 to 7
    const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5;
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 3 + Math.random() * 5,
      length: 8 + Math.random() * 22,
      alpha: (0.35 + Math.random() * 0.65) * BRIGHTNESS,
      rotation: Math.random() * Math.PI,
    };
  }

  // Start with a few already on screen.
  const stars = Array.from({ length: 12 }, () => makeStar(true));
  let last = 0;
  let waiting = 0;

  function frame(time) {
    requestAnimationFrame(frame);
    const delta = last ? Math.min((time - last) / 1000, 0.05) : 0;
    last = time;
    ctx.clearRect(0, 0, width, height);

    // Stay off pages that already have their own shower (home and 404).
    if (!document.body || document.querySelector("#starfield, #falling-stars")) return;

    waiting += delta * RATE;
    while (waiting >= 1) {
      stars.push(makeStar(false));
      waiting--;
    }

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.x += s.vx * delta * 60;
      s.y += s.vy * delta * 60;
      s.life -= delta * FADE;
      if (s.life <= 0 || s.x > width + 100 || s.y > height + 100) {
        stars.splice(i, 1);
        continue;
      }

      const tailX = s.x - (s.vx * s.length) / 2;
      const tailY = s.y - (s.vy * s.length) / 2;
      const gradient = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      gradient.addColorStop(0, "#facc15");
      gradient.addColorStop(1, "rgba(250,204,21,0)");

      ctx.globalAlpha = s.life * s.alpha;
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.strokeStyle = "#facc15";
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const r = p % 2 === 0 ? s.size : s.size * 0.45;
        const a = (Math.PI * p) / 5 - Math.PI / 2 + s.rotation;
        ctx.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  requestAnimationFrame(frame);
})();
