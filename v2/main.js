(() => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Theme toggle (persisted)
  const root = document.documentElement;
  const saved = localStorage.getItem("v2-theme");
  if (saved === "dark" || saved === "light") {
    root.dataset.theme = saved;
  }

  function updateThemeButtons() {
    const isDark = root.dataset.theme === "dark";
    $$("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.textContent = isDark ? (btn.dataset.lightLabel || "Light") : (btn.dataset.darkLabel || "Dark");
    });
  }
  updateThemeButtons();

  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("v2-theme", root.dataset.theme);
      updateThemeButtons();
    });
  });

  // Scrollspy for left rail
  const navLinks = $$(".rail-nav a");
  const sections = navLinks
    .map((a) => document.getElementById(a.dataset.section))
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
  }

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.1, 0.5] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Preserve anchor on language switch
  $$(".pill-switch a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.getAttribute("aria-current") === "true") return;
      const active = $(".rail-nav a.active")?.dataset.section;
      if (active) {
        event.preventDefault();
        location.href = `${link.getAttribute("href")}#${active}`;
      }
    });
  });

  // Mobile drawer
  const menuBtn = $("#mobile-menu-btn");
  const drawer = $("#mobile-drawer");
  const isOpen = () => drawer?.classList.contains("open");

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  menuBtn?.addEventListener("click", () => setDrawer(!isOpen()));
  $$("a", drawer).forEach((a) => a.addEventListener("click", () => setDrawer(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setDrawer(false);
  });

  // Copy email
  const status = $("[data-copy-status]");
  $$("[data-copy]").forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener("click", async () => {
      const done = btn.dataset.done || "Copied";
      try {
        await navigator.clipboard.writeText(btn.dataset.copy || "");
      } catch {
        // Fallback: no-op
      }
      btn.textContent = done;
      if (status) status.textContent = done;
      setTimeout(() => {
        btn.textContent = original;
        if (status) status.textContent = "";
      }, 2200);
    });
  });
})();
