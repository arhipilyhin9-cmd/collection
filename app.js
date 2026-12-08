/* Кухни & Мебель Collection: фильтр работ, просмотр фото, 3D-стек, копирование текста для Telegram.
   Всё содержимое есть в HTML и без этого файла. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 3D-стек: слои раздвигаются один раз ---------- */
  const stack = $("[data-stack]");
  if (stack && !reduce) {
    const conn = navigator.connection || {};
    const slow = conn.saveData || /(^|-)2g/.test(conn.effectiveType || "");
    const art = matchMedia("(max-width: 767px)").matches ? $(".st-mob", stack) : $(".st-desk", stack);
    const layers = $$(".st-l", art);
    const still = () => stack.classList.add("is-static"); // запасной вариант: статичный кадр
    if (slow || layers.length !== 3) still();
    else {
      let left = 3, late = false;
      const timer = setTimeout(() => { late = true; still(); }, 3500);
      layers.forEach((img) => {
        img.onload = img.onerror = () => {
          if (--left || late) return;
          clearTimeout(timer);
          if (layers.some((i) => !i.naturalWidth)) return still();
          Promise.all(layers.map((i) => (i.decode ? i.decode().catch(() => {}) : 0))).then(() => {
            stack.classList.add("is-anim");
            requestAnimationFrame(() => requestAnimationFrame(() => stack.classList.add("is-go")));
          });
        };
        img.fetchPriority = "low";
        img.sizes = img.getAttribute("sizes");
        img.srcset = img.dataset.srcset;
      });
    }
  }

  /* ---------- фильтр работ ---------- */
  const grid = $("[data-works]");
  const chips = $$(".chip[data-filter]");
  function filter(cat, scroll) {
    if (!grid || !chips.length) return;
    if (!chips.some((c) => c.dataset.filter === cat)) cat = "all";
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === cat)));
    $$(".work", grid).forEach((w) => {
      const show = cat === "all" || w.dataset.cat === cat;
      w.hidden = !show;
      w.classList.toggle("is-in", show && !reduce);
    });
    if (scroll) $("#raboty").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  chips.forEach((c) => c.addEventListener("click", () => {
    filter(c.dataset.filter);
    history.replaceState(null, "", c.dataset.filter === "all" ? "#raboty" : "#raboty-" + c.dataset.filter);
  }));
  $$("[data-cat-link]").forEach((a) => a.addEventListener("click", (e) => {
    if (!grid) return;
    e.preventDefault();
    filter(a.dataset.catLink, true);
    history.replaceState(null, "", "#raboty-" + a.dataset.catLink);
  }));
  const m = location.hash.match(/^#raboty-([a-z]+)$/);
  if (m) filter(m[1], true);

  /* ---------- просмотр фото ---------- */
  const G = JSON.parse(($("#galleries") || {}).textContent || "{}");
  const lb = $(".lb");
  let cur = null, idx = 0, opener = null;
  function show(i) {
    const g = G[cur]; idx = (i + g.i.length) % g.i.length;
    const it = g.i[idx];
    const box = $(".lb-img", lb);
    box.innerHTML = "";
    const img = new Image();
    img.sizes = "(min-width: 1200px) 1200px, 100vw";
    img.srcset = it.s; img.alt = it.a; img.width = it.w; img.height = it.h;
    box.appendChild(img);
    $(".lb-t", lb).textContent = g.t;
    $(".lb-n", lb).textContent = g.i.length > 1 ? `${idx + 1} из ${g.i.length}` : "";
    $(".lb-prev", lb).hidden = $(".lb-next", lb).hidden = g.i.length < 2;
  }
  $$("[data-gallery]").forEach((b) => b.addEventListener("click", () => {
    if (!lb || !lb.showModal || !G[b.dataset.gallery]) return;
    cur = b.dataset.gallery; opener = b;
    show(0); lb.showModal();
  }));
  if (lb) {
    $(".lb-x", lb).addEventListener("click", () => lb.close());
    $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-in")) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
    lb.addEventListener("close", () => { $(".lb-img", lb).innerHTML = ""; if (opener) opener.focus(); });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- Telegram: ссылка на аккаунт не умеет подставлять текст, поэтому копируем его ---------- */
  const toast = $(".toast");
  let tt;
  function say(t) { if (!toast) return; toast.textContent = t; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 3600); }
  $$("[data-copy]").forEach((a) => a.addEventListener("click", () => {
    const t = a.dataset.copy;
    copyText(t).then(() => say("Текст сообщения скопирован. Вставьте его в чат Telegram."), () => {});
  }));

  /* ---------- ссылка на конкретный образец: копируем адрес с якорем ---------- */
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise((ok, fail) => { // запасной путь для старых браузеров и http
      const ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      let done = false; try { done = document.execCommand("copy"); } catch (e) {}
      ta.remove(); done ? ok() : fail();
    });
  }
  $$("[data-share]").forEach((b) => b.addEventListener("click", () => {
    const url = location.origin + location.pathname + "#" + b.dataset.share;
    copyText(url).then(() => say("Ссылка на образец скопирована. Её можно отправить в мессенджер."), () => say("Не получилось скопировать. Ссылка: " + url));
  }));

  /* ---------- меню на телефоне закрывается после перехода ---------- */
  const menu = $(".hd-menu");
  if (menu) {
    const sum = $("summary", menu), panel = $(".mn", menu);
    let byLink = false;
    $$("a", menu).forEach((a) => a.addEventListener("click", () => { byLink = true; menu.removeAttribute("open"); }));
    menu.addEventListener("toggle", () => {
      if (menu.open) { byLink = false; if (panel) panel.focus({ preventScroll: true }); }
      else if (!byLink) sum.focus({ preventScroll: true }); // после "Закрыть" и Esc фокус на кнопке меню; после перехода по ссылке не мешаем прокрутке к разделу
    });
    document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.removeAttribute("open"); });
    document.addEventListener("keydown", (e) => {
      if (!menu.open) return;
      if (e.key === "Escape") { menu.removeAttribute("open"); return; }
      if (e.key !== "Tab" || !panel) return;
      // фокус не уходит из открытого меню: кнопка "Закрыть" и ссылки внутри по кругу
      const items = [sum, ...$$("a[href]", panel)].filter((x) => x.offsetParent !== null || x === sum);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- цели Метрики (только если счётчик подключён в боевой сборке) ---------- */
  if (window.COLLECTION_METRIKA) document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-goal]");
    if (a && window.ym) window.ym(window.COLLECTION_METRIKA, "reachGoal", a.dataset.goal.replace(/-.*/, ""));
  });
})();
