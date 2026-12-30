document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;
  const nav = document.querySelector(".nav");
  const hero = document.getElementById("hero");

  if (nav && hero) {
    if (canObserve) {
      new IntersectionObserver(
        ([entry]) => nav.classList.toggle("past-hero", !entry.isIntersecting),
        { rootMargin: "-80px 0px 0px 0px" }
      ).observe(hero.querySelector(".hero-copy") || hero);
    } else {
      nav.classList.add("past-hero");
    }
  }

  const reveals = document.querySelectorAll("[data-reveal]");
  if (calm || !canObserve) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const revealer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            revealer.unobserve(entry.target);
            setTimeout(() => entry.target.classList.add("in"), i * 90);
          });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );
    reveals.forEach((el) => revealer.observe(el));
  }

  const shots = document.querySelector(".shots");
  const dots = document.querySelectorAll(".dots i");
  if (shots && dots.length && canObserve) {
    const items = [...shots.children];
    const tracker = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = items.indexOf(entry.target);
          dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
        });
      },
      { root: shots, threshold: 0.6 }
    );
    items.forEach((item) => tracker.observe(item));
  }

  const tapes = document.querySelector(".tapes");
  if (tapes) {
    const tracks = tapes.querySelectorAll(".tape-track");
    const genres = tapes.querySelector(".tape-genres .tape-group");
    const fitTapes = () => {
      const speed = genres.offsetWidth / 22;
      if (!speed) return;
      for (const track of tracks) {
        const group = track.firstElementChild;
        const width = group.offsetWidth;
        if (!width) continue;
        const copies = Math.ceil(track.parentElement.clientWidth / width) + 1;
        while (track.childElementCount < copies) track.append(group.cloneNode(true));
        track.style.setProperty("--shift", `-${100 / track.childElementCount}%`);
        track.style.setProperty("--duration", `${width / speed}s`);
        track.classList.add("run");
      }
    };
    fitTapes();
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(fitTapes);
      observer.observe(tapes);
      for (const track of tracks) observer.observe(track.firstElementChild);
    }
  }

  const stage = document.querySelector(".stage");
  if (stage && hero && !calm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (event) => {
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) / innerWidth;
      const y = (event.clientY - (box.top + box.height / 2)) / innerHeight;
      stage.style.setProperty("--rx", Math.max(-1, Math.min(1, x * 2)).toFixed(3));
      stage.style.setProperty("--ry", Math.max(-1, Math.min(1, y * 2)).toFixed(3));
    });
    hero.addEventListener("pointerleave", () => {
      stage.style.setProperty("--rx", 0);
      stage.style.setProperty("--ry", 0);
    });
  }
});
