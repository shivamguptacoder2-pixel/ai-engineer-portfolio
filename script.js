(function () {
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navItems = Array.from(document.querySelectorAll(".nav-links a"));
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const year = document.getElementById("year");
  const navTargets = navItems
    .map((item) => document.querySelector(item.getAttribute("href")))
    .filter(Boolean);
  let activeSectionId = "";
  let scrollSpyFrame = null;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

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
})();
