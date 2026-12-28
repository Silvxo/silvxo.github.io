(() => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const nav = $(".nav");
  const ind = $(".nav-ind", nav);
  const links = $$(".nav-links a", nav);

  function syncIndicator() {
    const active = $(".nav-links a.active", nav);
    if (!ind) return;
    if (!active || !active.offsetWidth) {
      ind.style.width = "0";
      return;
    }
    const li = active.parentElement;
    ind.style.width = `${active.offsetWidth}px`;
    ind.style.transform = `translateX(${li.offsetLeft}px)`;
  }

  function setActive(id) {
    links.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
    syncIndicator();
  }

  const sections = links
    .map((a) => document.getElementById(a.dataset.section))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-32% 0px -56% 0px", threshold: [0, 0.05, 0.4] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY < 180) setActive(null);
    },
    { passive: true }
  );
  window.addEventListener("resize", syncIndicator);
  document.fonts?.ready.then(syncIndicator);

  // Preserve active section anchor when switching EN / PT
  $$(".lang a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.getAttribute("aria-current") === "true") return;
      const activeSection = $(".nav-links a.active", nav)?.dataset.section;
      if (activeSection) {
        event.preventDefault();
        location.href = `${link.getAttribute("href")}#${activeSection}`;
      }
    });
  });

  // Mobile sheet menu
  const menuBtn = $("#menu-btn");
  const sheet = $("#sheet");
  const isOpen = () => sheet?.classList.contains("open");

  function setMenu(open, returnFocus = true) {
    if (!sheet || !menuBtn) return;
    sheet.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = (open ? menuBtn.dataset.close : menuBtn.dataset.open) ?? "";
    if (open) {
      $("a", sheet)?.focus();
    } else if (returnFocus) {
      menuBtn.focus();
    }
  }

  menuBtn?.addEventListener("click", () => setMenu(!isOpen()));
  $$("a", sheet).forEach((a) => a.addEventListener("click", () => setMenu(false, false)));

  document.addEventListener("click", (event) => {
    if (isOpen() && !sheet.contains(event.target) && !menuBtn.contains(event.target)) {
      setMenu(false, false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) setMenu(false);
  });

  // Copy email address
  const copyStatus = $("[data-copy-status]");
  $$("[data-copy]").forEach((btn) => {
    const initial = btn.textContent ?? "";
    btn.addEventListener("click", async () => {
      let feedback = btn.dataset.done ?? "Copied";
      try {
        await navigator.clipboard.writeText(btn.dataset.copy ?? "");
      } catch {
        const addr = btn.parentElement?.querySelector(".addr");
        if (addr) {
          const range = document.createRange();
          range.selectNodeContents(addr);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        feedback = btn.dataset.failed ?? initial;
      }
      btn.textContent = feedback;
      if (copyStatus) copyStatus.textContent = feedback;
      setTimeout(() => {
        btn.textContent = initial;
        if (copyStatus) copyStatus.textContent = "";
      }, 2400);
    });
  });
})();
