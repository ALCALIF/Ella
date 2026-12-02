(function () {
  const SUPABASE_URL = "https://rbzdkgdhounblngjzkcd.supabase.co";
  const SUPABASE_KEY = "sb_publishable_TIm2U9HzhHGSz9V9gWcPcQ_tQ3ORsdO";

  window.ellaSave = function (table, row) {
    return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(row)
    }).catch(() => {});
  };

  // Log page visit directly to Supabase
  window.ellaSave("page_visits", {
    path: window.location.pathname || "/",
    user_agent: navigator.userAgent || ""
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let lastTime = 0;
  const symbols = ["✨", "♥", "♡"];
  const colors = ["#be185d", "#ff2e93", "#9333ea", "#db2777"];

  function spawnSparkle(x, y) {
    const el = document.createElement("span");
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.setAttribute("aria-hidden", "true");
    el.style.position = "fixed";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.pointerEvents = "none";
    el.style.zIndex = "9999";
    el.style.fontSize = `${10 + Math.random() * 8}px`;
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.style.transform = "translate(-50%, -50%) scale(1)";
    el.style.transition = "transform 0.75s ease-out, opacity 0.75s ease-out";
    el.style.opacity = "0.9";
    document.body.appendChild(el);

    requestAnimationFrame(() => {
      el.style.transform = `translate(${(Math.random() - 0.5) * 36}px, ${-18 - Math.random() * 26}px) scale(0.3)`;
      el.style.opacity = "0";
    });

    setTimeout(() => el.remove(), 780);
  }

  document.addEventListener("pointermove", (e) => {
    const now = Date.now();
    if (now - lastTime < 55) return;
    lastTime = now;
    spawnSparkle(e.clientX, e.clientY);
  }, { passive: true });
})();
