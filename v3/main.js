(() => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Theme toggle (dark-first default, persisted)
  const root = document.documentElement;
  const saved = localStorage.getItem("v3-theme");
  if (saved === "light" || saved === "dark") {
    root.dataset.theme = saved;
  }

  function syncThemeBtn() {
    const isLight = root.dataset.theme === "light";
    $$("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isLight));
      btn.textContent = isLight ? (btn.dataset.darkLabel || "Dark") : (btn.dataset.lightLabel || "Light");
    });
  }
  syncThemeBtn();

  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
      localStorage.setItem("v3-theme", root.dataset.theme);
      syncThemeBtn();
    });
  });

  // Scrollspy
  const navLinks = $$(".nav-links a");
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

  // Preserve anchor across EN / PT toggle
  $$(".lang-toggle a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.getAttribute("aria-current") === "true") return;
      const active = $(".nav-links a.active")?.dataset.section;
      if (active) {
        event.preventDefault();
        location.href = `${link.getAttribute("href")}#${active}`;
      }
    });
  });

  // Mobile nav toggle
  const menuBtn = $("#menu-toggle");
  const mobileNav = $("#mobile-nav");
  menuBtn?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", mobileNav).forEach((a) =>
    a.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    })
  );

  // Interactive project filter tabs
  const filterBtns = $$(".filter-btn");
  const projCards = $$(".proj-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-pressed", String(isCurrent));
      });
      projCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        const show = target === "all" || cats.includes(target);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Copy email
  const status = $("[data-copy-status]");
  $$("[data-copy]").forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener("click", async () => {
      const done = btn.dataset.done || "Copied!";
      try {
        await navigator.clipboard.writeText(btn.dataset.copy || "");
      } catch {
        // fallback ignored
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
