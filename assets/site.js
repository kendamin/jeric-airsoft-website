// Jeric Airsoft: shared behaviour for Option A and B.
// Message chooser (native <dialog>), photo viewer, copy-and-open Messenger for the order slip.
(() => {
  const msg = document.getElementById("msgDialog");
  if (msg) {
    const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    const inFacebookApp = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram/i.test(navigator.userAgent);
    if (isPhone) document.getElementById("msgApp").hidden = false;        // the app link only works on phones
    if (inFacebookApp) document.getElementById("msgNote").hidden = false;  // the tip only where the problem happens
    const topic = document.getElementById("msgTopic");
    const base = topic ? topic.textContent : "";
    // Every m.me link opens the chooser. Without JavaScript the plain m.me links still work.
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="https://m.me/"]');
      if (!a || msg.contains(a) || a.dataset.direct !== undefined) return;
      e.preventDefault();
      if (topic) topic.textContent = a.dataset.topic ? `Ask about ${a.dataset.topic}. ` + base : base;
      msg.showModal();
      msg.querySelector(".btn:not([hidden])")?.focus();
    });
  }

  // Safari: tap outside to close (closedby="any" does this natively elsewhere)
  const lightDismiss = d => {
    if (!d || "closedBy" in HTMLDialogElement.prototype) return;
    let downOutside = false;
    const outside = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    d.addEventListener("pointerdown", e => { downOutside = outside(e); });
    d.addEventListener("pointerup", e => { if (downOutside && outside(e)) d.close(); });
  };
  lightDismiss(msg);

  // Photo viewer
  const lb = document.getElementById("lightbox"), lbImg = document.getElementById("lbImg");
  if (lb) {
    lightDismiss(lb);
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-full]"); if (!b) return;
      const img = b.querySelector("img");
      lbImg.src = b.dataset.full; lbImg.alt = img ? img.alt : "";
      lb.showModal();
    });
  }

  // Order slip (Option B): builds a message, copies it, then opens Messenger
  const slip = document.getElementById("slip");
  if (slip) {
    const out = document.getElementById("slipPreview"), toast = document.getElementById("slipToast");
    const build = () => {
      const f = new FormData(slip);
      const lines = [
        "Hi Jeric Airsoft! Inquiry from your website:",
        `Looking for: ${f.get("cat")}`,
        f.get("unit") ? `Unit / details: ${f.get("unit")}` : "",
        f.get("get") === "ship" ? `Ship to: ${f.get("city") || "(city / province)"}` : "Pick up at the shop",
        f.get("name") ? `Name: ${f.get("name")}` : "",
        "Price and availability please. Salamat!"
      ].filter(Boolean);
      return lines.join("\n");
    };
    const sync = () => {
      out.textContent = build();
      document.getElementById("cityRow").hidden = new FormData(slip).get("get") !== "ship";
    };
    slip.addEventListener("input", sync); slip.addEventListener("change", sync); sync();
    slip.addEventListener("submit", async e => {
      e.preventDefault();
      const text = build();
      try { await navigator.clipboard.writeText(text); toast.textContent = "Message copied. Paste it in Messenger."; }
      catch { toast.textContent = "Copy the message above, then paste it in Messenger."; }
      const a = document.createElement("a");
      a.href = "https://m.me/61560961873194"; a.target = "_blank"; a.rel = "noopener"; a.dataset.direct = "";
      document.body.append(a); a.click(); a.remove();
    });
  }

  const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
})();
