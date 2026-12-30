// Plays a demo's clip (_ext/demo_clips.py) while the pointer is on its card, or
// while the card has the keyboard's focus. On a touch screen, the cards in the
// middle of the screen play one after another.
{
  const cards = new Map(
    [...document.querySelectorAll(":is(.demo, .slide) video")].map((video) => [
      video.closest(".demo, .slide"),
      video,
    ]),
  );
  let current = null;
  let turns = [];

  const play = (card) => {
    if (card === current) return;
    const before = cards.get(current);
    if (before) {
      before.classList.remove("plays");
      before.pause();
    }
    current = card;
    const video = cards.get(card);
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {}); // stopped before it had loaded
  };

  const start = () => {
    for (const [card, video] of cards) {
      video.onplaying = () => video.classList.toggle("plays", card === current);
      video.onended = () => {
        const next = turns[(turns.indexOf(card) + 1) % turns.length];
        if (next && next !== card) play(next);
        else video.play();
      };
      card.addEventListener("pointerenter", (event) => event.pointerType === "mouse" && play(card));
      card.addEventListener("pointerleave", (event) => event.pointerType === "mouse" && play(null));
      card.addEventListener("focusin", () => play(card));
      card.addEventListener("focusout", () => play(null));
    }
    if (!matchMedia("(hover: none)").matches) return;
    const middle = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          middle[isIntersecting ? "add" : "delete"](target.closest(".demo, .slide"));
        }
        turns = [...cards.keys()].filter((card) => middle.has(card));
        if (!turns.includes(current)) play(turns[0] ?? null);
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const video of cards.values()) observer.observe(video.parentNode);
  };

  if (cards.size && !matchMedia("(prefers-reduced-motion: reduce)").matches) start();
}
