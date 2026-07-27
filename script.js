(function () {
  const root = document.documentElement;
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-links");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  const counters = Array.from(document.querySelectorAll("[data-counter]"));
  const motionItems = Array.from(document.querySelectorAll("[data-motion]"));
  const portrait = document.querySelector("[data-portrait]");
  const year = document.getElementById("year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let activeSection = "";
  let scrollFrame = null;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  revealItems.forEach((item) => {
    if (item.dataset.delay) {
      item.style.setProperty("--delay", `${item.dataset.delay}ms`);
    }
  });

  function closeMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }

  if (navMenu && navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  function setActiveSection(sectionId) {
    if (sectionId === activeSection) return;
    activeSection = sectionId;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const nextHash = sectionId ? `#${sectionId}` : "";
    if (window.location.hash !== nextHash) {
      const nextUrl = nextHash || window.location.pathname + window.location.search;
      history.replaceState(null, "", nextUrl);
    }
  }

  function updatePageState() {
    scrollFrame = null;
    const scrollTop = window.scrollY;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(scrollTop / scrollable, 1) : 0;

    root.style.setProperty("--progress", `${progress * 100}%`);

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 10);
    }

    if (!sections.length) return;

    const headerOffset = header ? header.offsetHeight : 0;
    const marker = scrollTop + headerOffset + Math.min(window.innerHeight * 0.34, 260);
    let current = null;

    sections.forEach((section) => {
      if (section.offsetTop <= marker) {
        current = section;
      }
    });

    setActiveSection(current ? current.id : "");
  }

  function requestPageUpdate() {
    if (scrollFrame !== null) return;
    scrollFrame = window.requestAnimationFrame(updatePageState);
  }

  window.addEventListener("scroll", requestPageUpdate, { passive: true });
  window.addEventListener("resize", requestPageUpdate);
  updatePageState();

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  function animateCounter(counter) {
    if (counter.dataset.counted === "true") return;
    counter.dataset.counted = "true";

    const target = Number(counter.dataset.counter);
    const decimals = String(counter.dataset.counter).includes(".") ? 1 : 0;

    if (!Number.isFinite(target) || reduceMotion.matches) {
      counter.textContent = target.toFixed(decimals);
      return;
    }

    const duration = Math.min(1250, 700 + target * 0.7);
    const start = window.performance.now();

    function draw(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      counter.textContent = (target * eased).toFixed(decimals);

      if (elapsed < 1) {
        window.requestAnimationFrame(draw);
      }
    }

    window.requestAnimationFrame(draw);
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
      { threshold: 0.7 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  if (finePointer.matches && !reduceMotion.matches) {
    motionItems.forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        item.style.setProperty("--spot-x", `${x}%`);
        item.style.setProperty("--spot-y", `${y}%`);
      });

      item.addEventListener("pointerleave", () => {
        item.style.setProperty("--spot-x", "50%");
        item.style.setProperty("--spot-y", "50%");
      });
    });

    if (portrait) {
      portrait.addEventListener("pointermove", (event) => {
        const rect = portrait.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        portrait.style.transform = `perspective(1000px) rotateX(${-y * 1.8}deg) rotateY(${x * 2.2}deg)`;
      });

      portrait.addEventListener("pointerleave", () => {
        portrait.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
      });
    }
  }

  window.addEventListener("load", () => {
    window.requestAnimationFrame(requestPageUpdate);
  });
})();
