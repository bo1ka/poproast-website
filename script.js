document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const bar = document.querySelector(".sticky");
  const hero = document.getElementById("hero");
  if (!bar || !hero) return;
  if (!("IntersectionObserver" in window)) {
    bar.classList.add("past-hero");
    return;
  }
  new IntersectionObserver(
    ([entry]) => bar.classList.toggle("past-hero", !entry.isIntersecting),
    { rootMargin: "-80px 0px 0px 0px" }
  ).observe(hero);
});
