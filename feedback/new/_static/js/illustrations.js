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
}
