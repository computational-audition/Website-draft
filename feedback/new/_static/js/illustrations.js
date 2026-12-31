// Lets a drawing's parts appear once it has scrolled into view (_static/css/custom.css).
{
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("seen");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  for (const drawing of document.querySelectorAll(".illustration")) observer.observe(drawing);
  // A drawing that tells a story in steps starts again when the pointer comes back to it.
  for (const drawing of document.querySelectorAll(".illustration > .replay")) {
    drawing.addEventListener("pointerenter", () => {
      const parts = drawing.getAnimations({ subtree: true });
      if (parts.every((part) => part.playState === "finished")) for (const part of parts) part.play();
    });
  }
}
