(function () {
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navItems = Array.from(document.querySelectorAll(".nav-links a"));
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const counters = Array.from(document.querySelectorAll("[data-counter]"));
  const scrollProgress = document.querySelector(".scroll-progress span");
  const motionSurfaces = Array.from(
    document.querySelectorAll(
      ".focus-list article, .work-card, .project-card, .skill-group, .stat-card, .timeline-content, .contact-list div"
    )
  );
  const year = document.getElementById("year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const navTargets = navItems
    .map((item) => document.querySelector(item.getAttribute("href")))
    .filter(Boolean);
  let activeSectionId = "";
  let scrollSpyFrame = null;

  document.querySelectorAll(".work-grid, .focus-list, .timeline, .project-grid, .skills-grid, .achievement-grid").forEach((group) => {
    Array.from(group.children).forEach((item, index) => {
      if (item.classList.contains("reveal")) {
        item.style.setProperty("--reveal-delay", `${Math.min(index * 80, 240)}ms`);
      }
    });
  });

  document.querySelectorAll(".skill-cloud, .trust-row").forEach((group) => {
    Array.from(group.children).forEach((chip, index) => {
      chip.style.setProperty("--chip-index", index);
    });
  });

  window.requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  function setScrollEffects() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;

    document.documentElement.style.setProperty("--scroll-progress", `${progress * 100}%`);
    document.documentElement.style.setProperty("--grid-shift", `${Math.min(window.scrollY * 0.035, 72)}px`);

    if (scrollProgress) {
      scrollProgress.setAttribute("data-progress", String(Math.round(progress * 100)));
    }
  }

  setHeaderState();
  setScrollEffects();
  window.addEventListener("scroll", setHeaderState, { passive: true });
  window.addEventListener("scroll", setScrollEffects, { passive: true });
  window.addEventListener("resize", setScrollEffects);

  function setActiveSection(sectionId, shouldUpdateHash) {
    if (sectionId === activeSectionId) return;
    activeSectionId = sectionId;

    navItems.forEach((item) => {
      item.classList.toggle("is-active", item.getAttribute("href") === `#${sectionId}`);
    });

    if (!shouldUpdateHash) return;

    if (!sectionId && window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } else if (sectionId && window.location.hash !== `#${sectionId}`) {
      history.replaceState(null, "", `#${sectionId}`);
    }
  }

  function updateActiveSection() {
    scrollSpyFrame = null;
    if (!navTargets.length) return;

    const headerOffset = header ? header.offsetHeight : 0;
    const marker = window.scrollY + headerOffset + Math.min(window.innerHeight * 0.32, 240);
    let currentSection = null;

    navTargets.forEach((section) => {
      if (section.offsetTop <= marker) {
        currentSection = section;
      }
    });

    setActiveSection(currentSection ? currentSection.id : "", true);
  }

  function requestScrollSpyUpdate() {
    if (scrollSpyFrame !== null) return;
    scrollSpyFrame = window.requestAnimationFrame(updateActiveSection);
  }

  updateActiveSection();
  window.addEventListener("scroll", requestScrollSpyUpdate, { passive: true });
  window.addEventListener("resize", requestScrollSpyUpdate);

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  function animateCounter(counter) {
    if (counter.dataset.counted === "true") return;
    counter.dataset.counted = "true";

    const target = Number(counter.dataset.counter);
    const decimals = Number(counter.dataset.decimals || 0);

    if (reduceMotion.matches || !Number.isFinite(target)) {
      counter.textContent = target.toFixed(decimals);
      return;
    }

    const duration = Math.min(1300, 720 + target * 0.8);
    const start = window.performance.now();

    function tick(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      counter.textContent = (target * eased).toFixed(decimals);

      if (elapsed < 1) {
        window.requestAnimationFrame(tick);
      }
    }

    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.72 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  motionSurfaces.forEach((surface) => {
    surface.classList.add("motion-surface");

    if (!finePointer.matches || reduceMotion.matches) return;

    surface.addEventListener("pointermove", (event) => {
      const rect = surface.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      surface.style.setProperty("--spot-x", `${x * 100}%`);
      surface.style.setProperty("--spot-y", `${y * 100}%`);
      surface.style.setProperty("--tilt-x", `${(0.5 - y) * 1.6}deg`);
      surface.style.setProperty("--tilt-y", `${(x - 0.5) * 1.8}deg`);
    });

    surface.addEventListener("pointerleave", () => {
      surface.style.setProperty("--spot-x", "50%");
      surface.style.setProperty("--spot-y", "50%");
      surface.style.setProperty("--tilt-x", "0deg");
      surface.style.setProperty("--tilt-y", "0deg");
    });
  });
})();
