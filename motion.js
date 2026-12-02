(() => {
  "use strict";

  const skills = [...document.querySelectorAll("[data-skill]")];
  const hoverAvailable = window.matchMedia("(any-hover: hover)");
  let openSkill = null;

  function openOnTap(skill) {
    openSkill?.removeAttribute("data-open");
    openSkill = skill;
    openSkill?.setAttribute("data-open", "");
  }

  for (const skill of skills) {
    skill.addEventListener("click", (event) => {
      const isTap = event.pointerType === "touch" || event.pointerType === "pen" ||
        (!event.pointerType && event.detail > 0 && !hoverAvailable.matches);
      if (!isTap) return;
      if (openSkill === skill) {
        openOnTap(null);
        return;
      }
      event.preventDefault();
      skill.removeAttribute("data-dismissed");
      openOnTap(skill);
    });
    skill.addEventListener("pointerleave", () => skill.removeAttribute("data-dismissed"));
    skill.addEventListener("blur", () => {
      skill.removeAttribute("data-dismissed");
      if (openSkill === skill) openOnTap(null);
    });
  }

  document.addEventListener("pointerdown", (event) => {
    if (openSkill && !event.target.closest("[data-skill]")) {
      openOnTap(null);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const active = skills.filter((skill) => (
      skill === openSkill || skill.matches(":hover, :focus-visible")
    ));
    if (!active.length) return;
    for (const skill of active) skill.setAttribute("data-dismissed", "");
    openOnTap(null);
  });

  const works = [...document.querySelectorAll("[data-work-reveal]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!works.length || !("IntersectionObserver" in window) || reducedMotion.matches) return;

  function showWork(work) {
    work.setAttribute("data-entered", "");
    observer.unobserve(work);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) showWork(entry.target);
    }
  }, { threshold: 0.2 });

  document.documentElement.classList.add("has-work-motion");
  for (const work of works) {
    const text = [...work.querySelectorAll("[data-work-text]")];
    text.forEach((item, index) => item.style.setProperty("--work-text-delay", `${60 + index * 60}ms`));
    work.addEventListener("focusin", () => showWork(work), { once: true });
    observer.observe(work);
  }
})();
