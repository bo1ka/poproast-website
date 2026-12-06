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
      ).observe(hero);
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

  const track = document.querySelector(".tape-track");
  if (track) {
    const group = track.firstElementChild;
    const width = group.offsetWidth;
    if (width) {
      const copies = Math.ceil(Math.max(innerWidth, 2600) / width) + 1;
      for (let i = 0; i < copies; i++) track.append(group.cloneNode(true));
      track.style.setProperty("--shift", `-${width}px`);
      track.classList.add(calm ? "filled" : "run");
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
