/*  וילת בוטיק מהדרין: page logic (vanilla JS, no libraries except Leaflet for the map).
    Everything the owner may want to change is in the "settings" part right below. */
"use strict";

(() => {
  /* =====================================================================
     הגדרות: כאן משנים פרטים. כל מה שמוגדר null לא מופיע באתר.
     ===================================================================== */

  // ===== פרטי העסק =====
  const BIZ = {
    name: "וילת בוטיק מהדרין",
    phone: "054-800-1138",
    whatsapp: "972548001138",           // אותו מספר, בפורמט בינלאומי בלי 0 ובלי מקפים
    address: "אור הגנוז, הגליל העליון",  // הכתובת המדויקת נשלחת עם אישור ההזמנה
    googleMaps: "https://www.google.com/maps/place/%D7%95%D7%99%D7%9C%D7%AA+%D7%91%D7%95%D7%98%D7%99%D7%A7+%D7%9E%D7%94%D7%93%D7%A8%D7%99%D7%9F/@33.006752,35.446403,17z/data=!4m6!3m5!1s0x151c2427c700d449:0x74597dc47c68e5ba!8m2!3d33.006752!4d35.446403", // הדף של המקום בגוגל (שם הביקורות)
    rating: null,                       // הדירוג בגוגל, לדוגמה 4.8. כל עוד null, הדירוג לא מוצג
  };

  // ===== המיקום במפה (מגוגל מפות) =====
  // כדי שהפין יעמוד בדיוק על השער: בגוגל מפות לוחצים לחיצה ארוכה על הכניסה ומעתיקים את שני המספרים.
  const PIN = [33.006752, 35.446403];

  // ===== פרטים על הבית (מספר, או null אם עוד לא ידוע) =====
  const FACTS = {
    guests: null,      // עד כמה אורחים, לדוגמה 8
    bedrooms: null,    // כמה חדרי שינה
    bathrooms: null,   // כמה חדרי רחצה
  };

  // ===== מחירים ללילה בשקלים (מספר, או null כל עוד לא רוצים להציג) =====
  const PRICES = { weekday: null, weekend: null };

  // ===== רשתות חברתיות (כתובת מלאה, או null) =====
  const SOCIAL = { instagram: null, facebook: null };

  // ===== תמונות: שם הקובץ בתיקייה img/photos ותיאור קצר (מופיע בגלריה ומוקרא לקוראי מסך) =====
  const PHOTOS = {
    "pool": "הבריכה המוארת בערב, מול הבית",
    "front": "הכניסה לוילה: בית אבן בשתי קומות",
    "living-day": "הסלון עם התקרה הגבוהה ופינת האוכל",
    "living": "הסלון ופינת האוכל בערב",
    "dining": "פינת האוכל, עם שולחן ארוך לכל המשפחה",
    "kitchen": "המטבח, עם שני מקררים גדולים",
    "bedroom": "חדר שינה עם יציאה למרפסת",
    "bedroom-2": "חדר שינה, עם מגבות מוכנות על המיטה",
    "patio-room": "המרפסת והדשא מול חדר השינה",
    "garden": "הגינה, עם כיסאות תלויים ופינת ישיבה",
    "terrace-evening": "המרפסת בערב, מול הר מירון",
    "roof-games": "גג המשחקים: פינג פונג וכדורגל שולחן",
  };

  // ===== שלושת הכרטיסים בחלק "הבית": אילו תמונות נפתחות בכל אחד =====
  const SPACES = {
    living: { name: "הסלון, פינת האוכל והמטבח", photos: ["living-day", "living", "dining", "kitchen"] },
    bedrooms: { name: "חדרי השינה", photos: ["bedroom", "bedroom-2", "patio-room"] },
    outside: { name: "הבריכה, החצר והגג", photos: ["pool", "garden", "terrace-evening", "roof-games", "front"] },
  };

  // ===== הגלריה: הסדר והגודל של כל תמונה (big = גדולה, wide = רחבה, tall = גבוהה, "" = רגילה) =====
  const GALLERY = [
    ["pool", "big"], ["garden", "tall"], ["living-day", "wide"],
    ["dining", "tall"], ["kitchen", ""], ["front", "wide"],
    ["bedroom", "wide"], ["roof-games", "wide"], ["bedroom-2", ""],
    ["living", "wide"], ["terrace-evening", "wide"], ["patio-room", "wide"],
  ];

  // ===== "יום אחד באחוזה": תמונות הפולרואיד =====
  // [שם התמונה, מה כתוב עליה]. מומלץ 5 תמונות, לפי הסדר של היום.
  const DAY = [
    ["living-day", "בוקר בסלון"],
    ["pool", "צהריים בבריכה"],
    ["roof-games", "משחק על הגג"],
    ["dining", "סעודת שבת"],
    ["terrace-evening", "ערב מול ההר"],
  ];

  // ===== ביקורות של אורחים =====
  // ביקורות אמיתיות בלבד: { text: "...", who: "שלומי", when: "אוגוסט 2025" }
  // שתי הביקורות מגוגל, בתרגום לעברית מהתרגום של גוגל (המקור של אפרת בעברית: כדאי להחליף בנוסח המקורי).
  const REVIEWS = [
    { who: "אפרת פנחסי", when: "2026",
      text: "מאוד נהנינו בוילת בוטיק מהדרין. היינו לסוף שבוע, חמישי, שישי ושבת, והיה מקסים! הוילה הייתה נקייה מאוד, היו מגבות בשפע ובר מים חמים וקרים." },
    { who: "Chavy F", when: "2025",
      text: "רצינו להודות על שבת מהנה במיוחד בוילת בוטיק מהדרין באור הגנוז. אירוח מושלם בוילה מטופחת, נקייה ומרווחת, עם חדרים מפוארים ומאובזרים היטב." },
  ];

  // ===== הצהרת נגישות =====
  const ACCESS_CONTACT = { name: null, phone: BIZ.phone, email: null };
  // מה נגיש בווילה עצמה. כל עוד הרשימה ריקה, החלק הזה לא מופיע בהצהרה.
  const ACCESS_PLACE = [];
  const DOCS_UPDATED = "דצמבר 2026";

  /* =====================================================================
     מכאן והלאה: הקוד של האתר
     ===================================================================== */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const photo = (k) => `img/photos/${k}.jpg`;
  const touch = matchMedia("(pointer: coarse)").matches;
  document.documentElement.classList.add("js");

  /* ---------- Contact details everywhere ---------- */
  const waLink = (t) => `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(t)}`;
  const openWA = (msg) => {
    // On phones (and inside Instagram's browser) popups are unreliable, so open WhatsApp in the same tab.
    if (touch) location.href = waLink(msg);
    else window.open(waLink(msg), "_blank", "noopener");
  };
  const telHref = "tel:+972" + BIZ.phone.replace(/\D/g, "").replace(/^0/, "");
  $$("[data-tel]").forEach((a) => (a.href = telHref));
  $$("[data-phone-text]").forEach((s) => { s.textContent = BIZ.phone; s.dir = "ltr"; });
  $(".hdr-call").setAttribute("aria-label", `חיוג ${BIZ.phone}`);  // on small screens only the icon shows
  $$("[data-address]").forEach((s) => (s.textContent = BIZ.address));
  $$("[data-address-title]").forEach((s) => (s.textContent = BIZ.address));
  if (BIZ.rating) $$("[data-rating]").forEach((s) => (s.textContent = BIZ.rating.toFixed(1)));
  else $$(".hero-rating, .rv-score").forEach((el) => el.remove());  // no rating yet: show neither
  $$("[data-google-link]").forEach((a) => (a.href = BIZ.googleMaps));
  $$("[data-year]").forEach((s) => (s.textContent = new Date().getFullYear()));
  $$("[data-wa]").forEach((el) => {
    if (el.tagName === "A") el.href = waLink(el.dataset.wa);
    el.addEventListener("click", (e) => { e.preventDefault(); openWA(el.dataset.wa); });
  });
  $$("[data-social]").forEach((a) => {
    const url = SOCIAL[a.dataset.social];
    if (url) { a.href = url; a.hidden = false; } else a.remove();
  });

  /* ---------- Header + mobile menu ---------- */
  const hdr = $(".hdr");
  const menuBtn = $(".menu-btn"), menu = $("#mobile-menu");
  const navLinks = $$(".nav a");
  const hero = $(".hero");
  const onScroll = () => {
    hdr.classList.toggle("solid", scrollY > 40 || !menu.hidden);
    document.body.classList.toggle("mbar-on", scrollY > hero.offsetHeight - 120);
    let cur = null;
    navLinks.forEach((a) => { const t = $(a.getAttribute("href")); if (t && t.getBoundingClientRect().top <= innerHeight * 0.4) cur = a; });
    navLinks.forEach((a) => (a === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "סגירת התפריט" : "תפריט");
    menuBtn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    document.body.style.overflow = open ? "hidden" : "";
    onScroll();
  };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  $$("a, button", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("resize", () => { if (innerWidth > 1080 && !menu.hidden) setMenu(false); });

  /* ---------- Facts + prices under the amenities ---------- */
  const nis = (n) => "₪" + n.toLocaleString("he-IL");
  const facts = [
    FACTS.guests && `עד ${FACTS.guests} אורחים`,
    FACTS.bedrooms && (FACTS.bedrooms === 1 ? "חדר שינה אחד" : `${FACTS.bedrooms} חדרי שינה`),
    FACTS.bathrooms && (FACTS.bathrooms === 1 ? "חדר רחצה אחד" : `${FACTS.bathrooms} חדרי רחצה`),
    (FACTS.guests || FACTS.bedrooms) && "שתי קומות",
    PRICES.weekday && `אמצע שבוע: ${nis(PRICES.weekday)} ללילה`,
    PRICES.weekend && `סוף שבוע: ${nis(PRICES.weekend)} ללילה`,
  ].filter(Boolean);
  if (facts.length) {
    const ul = $(".facts");
    ul.innerHTML = facts.map((f) => `<li>${f}</li>`).join("");
    ul.hidden = false;
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $(".lb-frame img"), lbCap = $(".lb-frame figcaption");
  let lbList = [], lbIdx = 0, lbOpener = null;
  const lbShow = (i) => {
    lbIdx = (i + lbList.length) % lbList.length;
    const k = lbList[lbIdx];
    lbImg.src = photo(k); lbImg.alt = PHOTOS[k] || "";
    lbCap.textContent = PHOTOS[k] || "";
    $(".lb-count").textContent = `${lbIdx + 1} מתוך ${lbList.length}`;
    [1, -1].forEach((d) => { const n = lbList[(lbIdx + d + lbList.length) % lbList.length]; new Image().src = photo(n); });
  };
  const lbOpen = (list, i, title) => {
    lbList = list; lbOpener = document.activeElement;
    $(".lb-name").textContent = title;
    lb.hidden = false; document.body.style.overflow = "hidden";
    lbShow(i);
    $(".lb-close").focus();
  };
  const lbClose = () => { lb.hidden = true; document.body.style.overflow = ""; lbOpener?.focus?.(); };
  $(".lb-close").addEventListener("click", lbClose);
  $(".lb-next").addEventListener("click", () => lbShow(lbIdx + 1));
  $(".lb-prev").addEventListener("click", () => lbShow(lbIdx - 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lbClose(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowLeft") lbShow(lbIdx + 1);   // RTL: left = next
    else if (e.key === "ArrowRight") lbShow(lbIdx - 1);
    else if (e.key === "Tab") { // keep focus inside
      const f = $$("button", lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 45) lbShow(lbIdx + (dx > 0 ? 1 : -1)); // RTL: the next photo comes from the left
  });

  /* ---------- The house: space cards open their photos ---------- */
  $$("[data-space]").forEach((b) => {
    const s = SPACES[b.dataset.space];
    b.querySelector("[data-count]").textContent = s.photos.length;
    b.setAttribute("aria-label", `${s.name}: ${s.photos.length} תמונות`);
    b.addEventListener("click", () => lbOpen(s.photos, 0, s.name));
  });

  /* ---------- Gallery ---------- */
  const gal = $(".gallery");
  const galList = GALLERY.map(([k]) => k);
  gal.innerHTML = GALLERY.map(([k, size], i) =>
    `<button type="button" class="g-item reveal${size ? " g-" + size : ""}" data-i="${i}" aria-label="הגדלת התמונה: ${PHOTOS[k]}">` +
    `<img src="${photo(k)}" alt="${PHOTOS[k]}" loading="lazy"></button>`).join("");
  $$(".g-item", gal).forEach((b) => b.addEventListener("click", () => lbOpen(galList, +b.dataset.i, "גלריה")));

  /* ---------- A day at the house: polaroids that land on the table as you scroll ---------- */
  const board = $(".pola-board");
  const dayList = DAY.map(([k]) => k);
  board.innerHTML = DAY.map(([k, cap], i) =>
    `<button type="button" class="pola" data-i="${i}" aria-label="הגדלת התמונה: ${cap}">` +
    `<img src="${photo(k)}" alt="${PHOTOS[k] || ""}" loading="lazy"><span class="pola-cap">${cap}</span></button>`).join("");
  const polas = $$(".pola", board);
  polas.forEach((b) => b.addEventListener("click", () => lbOpen(dayList, +b.dataset.i, "יום אחד באחוזה")));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    board.classList.add("pola-fly");
    let ticking = false;
    const land = () => {
      ticking = false;
      const r = board.getBoundingClientRect();
      // 0 when the board's top is at the bottom of the screen, 1 when it has come most of the way up
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.95)));
      polas.forEach((c, i) => {
        const t = Math.min(1, Math.max(0, (p - i * 0.1) / 0.5));
        c.style.setProperty("--t", (1 - Math.pow(1 - t, 3)).toFixed(3));
      });
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(land); } }, { passive: true });
    addEventListener("resize", land);
    land();
  }

  /* ---------- Reviews ---------- */
  // no review cards yet: the rating card below has its own link, so drop the one in the heading
  if (REVIEWS.length) {
    const star = '<svg><use href="#i-star"/></svg>';
    $(".reviews").innerHTML = REVIEWS.slice(0, 3).map((r) => `
      <figure class="review reveal">
        <span class="stars stars-gold" aria-label="5 כוכבים">${star.repeat(5)}</span>
        <blockquote>${r.text}</blockquote>
        <figcaption><span class="review-who">${r.who}</span>${r.sample ? `<br><span class="review-meta">ביקורת לדוגמה, תוחלף בביקורת אמיתית</span>` : r.when ? `<br><span class="review-meta">${r.when}, בגוגל</span>` : ""}</figcaption>
      </figure>`).join("");
  }

  /* ---------- Availability request (WhatsApp) ---------- */
  const bookDlg = $("#dlg-book"), form = $("form", bookDlg);
  const fIn = form.elements.in, fOut = form.elements.out;
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
  const nightsBetween = () => Math.round((new Date(fOut.value + "T12:00") - new Date(fIn.value + "T12:00")) / 864e5);
  const heDate = (s) => new Date(s + "T12:00").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" });
  const nightsText = (n) => (n === 1 ? "לילה אחד" : `${n} לילות`);
  const showNights = () => {
    const n = fIn.value && fOut.value ? nightsBetween() : 0;
    $(".nights", form).textContent = n > 0 ? nightsText(n) : "";
  };
  fIn.min = iso(new Date());
  fIn.addEventListener("change", () => {
    fOut.min = fIn.value ? addDays(fIn.value, 1) : fIn.min;
    if (fIn.value && (!fOut.value || fOut.value <= fIn.value)) fOut.value = addDays(fIn.value, 1);
    showNights();
  });
  fOut.addEventListener("change", showNights);
  // once a date is chosen, clear the earlier error
  [fIn, fOut].forEach((f) => f.addEventListener("change", () => {
    if (f.getAttribute("aria-invalid")) { f.removeAttribute("aria-invalid"); $(".f-error", form).hidden = true; }
  }));
  let bookOpener = null;
  const openBook = () => {
    closeDocs();
    bookOpener = document.activeElement;
    bookDlg.showModal(); document.body.style.overflow = "hidden";
    fIn.focus();
  };
  $$("[data-book]").forEach((b) => b.addEventListener("click", openBook));
  bookDlg.addEventListener("close", () => { document.body.style.overflow = ""; bookOpener?.focus?.(); });
  bookDlg.addEventListener("click", (e) => { if (e.target === bookDlg) bookDlg.close(); });
  $(".dlg-close", bookDlg).addEventListener("click", () => bookDlg.close());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $(".f-error", form);
    const bad = !fIn.value ? fIn : !fOut.value || fOut.value <= fIn.value ? fOut : null;
    [fIn, fOut].forEach((f) => f.removeAttribute("aria-invalid"));
    if (bad) {
      bad.setAttribute("aria-invalid", "true");
      err.textContent = bad === fIn ? "בחרו תאריך הגעה" : "תאריך העזיבה צריך להיות אחרי תאריך ההגעה";
      err.hidden = false; bad.focus();
      return;
    }
    err.hidden = true;
    const a = Math.max(1, +form.elements.adults.value || 1), k = Math.max(0, +form.elements.kids.value || 0);
    const name = form.elements.name.value.trim(), note = form.elements.note.value.trim();
    const msg = [
      `שלום, אשמח לבדוק זמינות ב${BIZ.name}.`,
      `הגעה: ${heDate(fIn.value)}`,
      `עזיבה: ${heDate(fOut.value)} (${nightsText(nightsBetween())})`,
      `אורחים: ${a === 1 ? "מבוגר אחד" : a + " מבוגרים"}${k ? (k === 1 ? " וילד אחד" : ` ו-${k} ילדים`) : ""}`,
      name && `שם: ${name}`,
      note && `הערה: ${note}`,
    ].filter(Boolean).join("\n");
    openWA(msg);
    bookDlg.close();
  });


  /* ---------- Booking bar under the opening photo ----------
     Dates and guests are picked right on the home page; the button opens the full form already filled in. */
  const qb = $("#quick-book");
  const qIn = qb.elements.in, qOut = qb.elements.out;
  qIn.min = iso(new Date());
  qIn.addEventListener("change", () => {
    qOut.min = qIn.value ? addDays(qIn.value, 1) : qIn.min;
    if (qIn.value && (!qOut.value || qOut.value <= qIn.value)) qOut.value = addDays(qIn.value, 1);
  });
  qb.addEventListener("submit", (e) => {
    e.preventDefault();
    fIn.value = qIn.value;
    fOut.min = fIn.value ? addDays(fIn.value, 1) : fIn.min;
    fOut.value = qOut.value;
    form.elements.adults.value = Math.min(30, Math.max(1, +qb.elements.guests.value || 2));
    form.elements.kids.value = 0;
    [fIn, fOut].forEach((f) => f.removeAttribute("aria-invalid"));
    $(".f-error", form).hidden = true;
    showNights();
    openBook();
    // go straight to what is still missing
    (!fIn.value ? fIn : !fOut.value ? fOut : form.elements.name).focus();
  });
  /* ---------- Accessibility statement + privacy policy ---------- */
  $$(".doc-updated").forEach((s) => (s.textContent = DOCS_UPDATED));
  const telA = (p) => `<a href="tel:+972${p.replace(/\D/g, "").replace(/^0/, "")}" dir="ltr">${p}</a>`;
  $(".acc-contact").innerHTML = [
    ACCESS_CONTACT.name && `<li>אחראי/ת נגישות: ${ACCESS_CONTACT.name}</li>`,
    ACCESS_CONTACT.phone && `<li>טלפון: ${telA(ACCESS_CONTACT.phone)}</li>`,
    ACCESS_CONTACT.email && `<li>דוא״ל: <a href="mailto:${ACCESS_CONTACT.email}" dir="ltr">${ACCESS_CONTACT.email}</a></li>`,
  ].filter(Boolean).join("");
  if (ACCESS_PLACE.length) {
    $(".acc-place-list").innerHTML = ACCESS_PLACE.map((x) => `<li>${x}</li>`).join("");
    $(".acc-place").hidden = false;
  }
  const docs = { accessibility: $("#dlg-accessibility"), privacy: $("#dlg-privacy") };
  let docOpener = null;
  function closeDocs() { Object.values(docs).forEach((d) => d.open && d.close()); }
  const openDoc = (name) => {
    const d = docs[name];
    if (!d || d.open) return;
    closeDocs();
    docOpener = document.activeElement;
    d.showModal(); d.scrollTop = 0; document.body.style.overflow = "hidden";
    d.querySelector(".dlg-close").focus();
    history.replaceState(null, "", `#${name}`);
  };
  Object.values(docs).forEach((d) => {
    d.addEventListener("close", () => {
      document.body.style.overflow = "";
      if (/^#(accessibility|privacy)$/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
      docOpener?.focus?.();
    });
    d.querySelector(".dlg-close").addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });
  $$("[data-dlg]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDoc(a.dataset.dlg); }));
  if (/^#(accessibility|privacy)$/.test(location.hash)) openDoc(location.hash.slice(1));

  /* ---------- Map: satellite / street map with a pin on the villa ---------- */
  const ll = PIN.join(",");
  $$('a[href^="https://waze.com/ul"]').forEach((a) => (a.href = `https://waze.com/ul?ll=${ll}&navigate=yes`));
  $$('a[href^="https://www.google.com/maps/search"]').forEach((a) => (a.href = BIZ.googleMaps));
  const mapEl = $(".map-canvas");
  if (window.L && mapEl) {
    const map = L.map(mapEl, {
      center: PIN, zoom: 17, minZoom: 9, maxZoom: 19,
      zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false,
    });
    L.control.zoom({ position: "bottomleft", zoomInTitle: "הגדלה", zoomOutTitle: "הקטנה" }).addTo(map);
    map.attributionControl.setPrefix(false);
    const esri = (service, opts = {}) => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`,
      { maxNativeZoom: 19, maxZoom: 19, ...opts });
    const layers = {
      k: L.layerGroup([
        esri("World_Imagery", { attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics" }),
        esri("Reference/World_Transportation", { opacity: .7 }),
        esri("Reference/World_Boundaries_and_Places"),
      ]),
      m: esri("World_Street_Map", { attribution: "&copy; Esri, HERE, Garmin, &copy; OpenStreetMap" }),
    };
    let mapType = "k"; // k = לוויין, m = מפה
    const setMap = () => {
      Object.entries(layers).forEach(([t, l]) => (t === mapType ? l.addTo(map) : map.removeLayer(l)));
      $$(".map-switch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === mapType));
    };
    $$(".map-switch button").forEach((b) => b.addEventListener("click", () => { if (mapType !== b.dataset.t) { mapType = b.dataset.t; setMap(); } }));
    setMap();
    L.marker(PIN, {
      icon: L.divIcon({
        className: "vl-pin",
        html: `<b class="vl-tag">${BIZ.name}</b><svg class="vl-drop" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s-11-10.4-11-19a11 11 0 0 1 22 0c0 8.6-11 19-11 19z"/><circle cx="12" cy="12" r="4.2"/></svg>`,
        iconSize: [0, 0], iconAnchor: [0, 0],
      }),
      keyboard: false, title: BIZ.name,
    }).addTo(map);
    // on phones: one finger scrolls the page, two fingers move the map
    if (touch) {
      mapEl.addEventListener("touchstart", (e) => (e.touches.length > 1 ? map.dragging.enable() : map.dragging.disable()), { passive: true });
      mapEl.addEventListener("touchend", () => map.dragging.disable(), { passive: true });
    }
    new ResizeObserver(() => map.invalidateSize()).observe(mapEl);
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    // cards in the same row come in one after another
    reveals.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      const i = sibs.indexOf(el);
      if (sibs.length > 2 && i > 0) el.style.transitionDelay = `${Math.min(i, 6) * 80}ms`;
    });
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -4% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("in"));
})();
