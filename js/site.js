// Collection D2: меню, однократное раскрытие фото и размерной линии, кухня по деталям, карта по нажатию.
// Без JS всё видно (класс .js ставится в head): детали списком, вместо карты ссылка на Яндекс Карты.
(() => {
  const btn = document.querySelector("[data-qa='menu-btn']"), menu = document.getElementById("menu");
  if (btn && menu) {
    const set = open => {
      btn.setAttribute("aria-expanded", open); menu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
      btn.querySelector(".sr").textContent = open ? "Закрыть меню" : "Меню";
    };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
    menu.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  }

  // Кухня по деталям (/kuhni/#detali): метка на общем кадре открывает крупный план этого места.
  // На ПК показан один крупный план, на телефоне лента: метка прокручивает ленту к своему кадру.
  const det = document.querySelector(".det-x");
  if (det) {
    const marks = [...det.querySelectorAll("[data-det]")], items = [...det.querySelectorAll(".det-i")];
    const narrow = matchMedia("(max-width:760px)");
    const open = (id, scroll) => {
      items.forEach(li => li.classList.toggle("on", li.id === "det-" + id));
      marks.forEach(m => m.toggleAttribute("aria-current", m.dataset.det === id));
      const li = document.getElementById("det-" + id);
      if (scroll && narrow.matches && li) li.parentElement.scrollTo({ left: li.offsetLeft - li.parentElement.offsetLeft, behavior: "smooth" });
    };
    marks.forEach(m => {
      m.addEventListener("click", e => { e.preventDefault(); open(m.dataset.det, true); });
      // наведение только подсвечивает метку и её пару
      m.addEventListener("mouseenter", () => marks.forEach(x => x.classList.toggle("hl", x.dataset.det === m.dataset.det)));
      m.addEventListener("mouseleave", () => marks.forEach(x => x.classList.remove("hl")));
    });
    det.classList.add("det-on");
    open(marks[0].dataset.det, false);
  }

  // Лента работ на телефоне: индикатор под лентой показывает, какая карточка перед глазами.
  const dirs = document.querySelector(".dirs"), dots = document.querySelectorAll(".dirs-dots i");
  if (dirs && dots.length) {
    const cards = [...dirs.children];
    const mark = () => {
      const x = dirs.scrollLeft, w = cards[0].offsetWidth || 1;
      const k = x + dirs.clientWidth >= dirs.scrollWidth - 4 ? cards.length - 1 : Math.round(x / (w + 10));
      dots.forEach((d, i) => d.classList.toggle("on", i === k));
    };
    dirs.addEventListener("scroll", mark, { passive: true }); mark();
  }

  // Карта Яндекса грузится только по нажатию, в границах кадра.
  const mb = document.querySelector("[data-map]");
  if (mb) mb.addEventListener("click", e => {
    e.preventDefault();
    const box = mb.closest(".way-box"), f = document.createElement("iframe");
    f.src = mb.dataset.map; f.title = "Салон Collection на Яндекс Картах"; f.loading = "eager"; f.allowFullscreen = true;
    box.classList.add("map-on"); box.replaceChildren(f);
  });

  const els = document.querySelectorAll(".rv, .dim, .dimw");
  const show = el => el.classList.add("in");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(show); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  els.forEach(el => io.observe(el));
})();
