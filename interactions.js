(() => {
  "use strict";

  const cover = document.querySelector(".cover");
  const thumbs = [...cover.querySelectorAll(".cover__thumb")];
  const works = document.querySelector(".work");
  const depth = document.querySelector(".scroll-depth");
  const cursor = document.querySelector(".work-pointer");
  const viewer = document.querySelector(".work-viewer");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const projects = window.portfolioContent.projects.filter(project => project.image);

  if (projects.length > 1 && thumbs.length) {
    const positions = thumbs.map(thumb => projects.findIndex(project => thumb.hash === "#" + project.id));
    let turn = 0;
    let visible = true;
    let changing = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(cover);
    }

    window.setInterval(async () => {
      if (reduced.matches || !visible || document.hidden || changing) return;
      if (thumbs.some(thumb => thumb.matches(":hover, :focus-within"))) return;
      const slot = turn++ % thumbs.length;
      const thumb = thumbs[slot];
      const next = (positions[slot] + 1) % projects.length;
      const project = projects[next];
      const incoming = new Image();
      incoming.alt = "";
      incoming.src = project.image;
      changing = true;
      try {
        await incoming.decode();
        if (reduced.matches || !visible || document.hidden || thumb.matches(":hover, :focus-within")) return;
        thumb.append(incoming);
        const reveal = incoming.animate(
          [{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0)" }],
          { duration: 525, easing: "cubic-bezier(.19,.83,.3,1)", fill: "both" }
        );
        await reveal.finished;
        thumb.replaceChildren(incoming);
        reveal.cancel();
        thumb.href = "#" + project.id;
        thumb.setAttribute("aria-label", "View " + project.title);
        positions[slot] = next;
      } catch {
        incoming.remove();
      } finally {
        changing = false;
      }
    }, 1100);
  }

  function fraction(value) {
    return Math.max(0, Math.min(1, value));
  }

  let activeFrame = null;
  let pointer = null;
  let scheduled = false;

  function setActiveFrame(frame) {
    if (frame === activeFrame) return;
    if (activeFrame) {
      for (const property of ["--art-x", "--art-y", "--art-scale"]) {
        activeFrame.style.removeProperty(property);
      }
    }
    activeFrame = frame;
  }

  function update() {
    scheduled = false;
    const workBounds = works.getBoundingClientRect();
    const vp = window.innerHeight;

    const amount = Math.min(
      fraction((vp - workBounds.top) / (vp * 0.3)),
      fraction((workBounds.bottom - vp * 0.44) / (vp * 0.3)),
      fraction((document.documentElement.scrollHeight - vp - window.scrollY) / (vp * 0.16))
    );
    const blur = viewer.open || reduced.matches ? 0 : amount;
    depth.style.setProperty("--depth", blur.toFixed(3));
    depth.toggleAttribute("data-visible", blur > 0.025);

    const target = pointer && !viewer.open
      ? document.elementFromPoint(pointer.x, pointer.y)?.closest(".project__open")
      : null;
    if (!target) {
      cursor.hidden = true;
      setActiveFrame(null);
      return;
    }

    const frame = target.closest("[data-work-image]");
    setActiveFrame(frame);
    cursor.hidden = false;
    const labelX = Math.max(0, Math.min(pointer.x + 16, window.innerWidth - cursor.offsetWidth - 8));
    const labelY = Math.max(0, Math.min(pointer.y + 17, vp - cursor.offsetHeight - 8));
    cursor.style.transform = "translate(" + labelX + "px," + labelY + "px)";

    if (!reduced.matches) {
      const rect = frame.getBoundingClientRect();
      const shiftX = (fraction((pointer.x - rect.left) / rect.width) - 0.5) * 13;
      const shiftY = (fraction((pointer.y - rect.top) / rect.height) - 0.5) * 10;
      frame.style.setProperty("--art-x", shiftX.toFixed(2) + "px");
      frame.style.setProperty("--art-y", shiftY.toFixed(2) + "px");
      frame.style.setProperty("--art-scale", "1.036");
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  document.addEventListener("pointermove", (event) => {
    pointer = event.pointerType === "mouse" ? { x: event.clientX, y: event.clientY } : null;
    schedule();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    pointer = null;
    schedule();
  });
  document.addEventListener("click", schedule);
  viewer.addEventListener("close", schedule);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  reduced.addEventListener("change", () => {
    setActiveFrame(null);
    schedule();
  });
  schedule();
})();
