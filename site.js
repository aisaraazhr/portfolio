(() => {
  "use strict";

  const content = window.portfolioContent;
  const projectList = document.querySelector("[data-projects]");
  const template = document.querySelector("#project-template");
  const viewer = document.querySelector(".work-viewer");
  const viewerMedia = viewer.querySelector("[data-viewer-media]");

  viewer.addEventListener("close", () => viewerMedia.replaceChildren());
  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });

  function mediaFor(project) {
    if (!project.video && !project.image) return null;
    if (!project.video) {
      const image = new Image();
      image.alt = project.alt || "";
      image.decoding = "async";
      image.src = project.image;
      return image;
    }

    const video = document.createElement("video");
    video.src = project.video;
    if (project.image) video.poster = project.image;
    video.controls = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = "none";
    video.setAttribute("aria-label", project.alt || project.title);
    return video;
  }

  for (const project of content.projects) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.id = project.id;
    card.querySelector("h3").textContent = project.title;
    card.querySelector("p").textContent = project.caption || "";

    const frame = card.querySelector("[data-work-image]");
    const artwork = mediaFor(project);
    if (artwork) {
      if (!project.video) artwork.loading = "lazy";
      artwork.setAttribute("data-work-art", "");
      frame.querySelector(".project__media").append(artwork);

      const open = document.createElement("button");
      open.type = "button";
      open.className = "project__open";
      open.setAttribute("aria-label", "See more: " + project.title);
      open.setAttribute("aria-haspopup", "dialog");
      open.innerHTML = '<span aria-hidden="true">SEE MORE</span>';
      if (project.video) open.classList.add("project__open--video");
      open.addEventListener("click", () => {
        viewer.querySelector("h2").textContent = project.title;
        viewer.querySelector("[data-viewer-caption]").textContent = project.caption || "";
        viewerMedia.replaceChildren(mediaFor(project));
        viewer.showModal();
      });
      frame.append(open);
      artwork.addEventListener("error", () => {
        artwork.remove();
        open.remove();
      }, { once: true });
    }
    projectList.append(card);
  }

  for (const label of document.querySelectorAll("[data-site-link]")) {
    const address = content.links[label.dataset.siteLink];
    if (!address) continue;

    const link = document.createElement("a");
    link.href = address;
    link.className = label.className;
    link.textContent = label.textContent;
    label.replaceWith(link);
  }
})();
