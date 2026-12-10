// Адрес веб-приложения Google Apps Script (заканчивается на /exec).
// Пока пуст — форма работает в тестовом режиме и ничего не отправляет.
// Инструкция: docs/google-sheets-setup.md
const FORM_ENDPOINT = "";

// Меню
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", e => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

// Форма
const form = document.getElementById("form");
const contact = document.getElementById("contact");
const contactLabel = document.getElementById("contact-label");
const status = document.getElementById("status");
const submit = document.getElementById("submit");

const hints = {
  "Telegram": ["Ваш Telegram", "@username"],
  "WhatsApp": ["Ваш номер в WhatsApp", "+7 900 000-00-00"],
  "Телефон": ["Ваш номер телефона", "+7 900 000-00-00"],
  "E-mail": ["Ваш e-mail", "name@example.com"]
};
form.querySelectorAll('input[name="channel"]').forEach(r => r.addEventListener("change", () => {
  const [l, p] = hints[r.value]; contactLabel.textContent = l; contact.placeholder = p;
}));

const setErr = (id, msg) => {
  const el = document.getElementById(id + "-err"); el.textContent = msg;
  const f = document.getElementById(id); if (f && f.closest(".field")) f.closest(".field").classList.toggle("invalid", !!msg);
};

function validate() {
  let ok = true;
  const name = form.name.value.trim();
  const channel = form.channel.value;
  const c = contact.value.trim();
  setErr("name", ""); setErr("contact", ""); document.getElementById("agree-err").textContent = "";
  if (name.length < 2) { setErr("name", "Напишите, пожалуйста, как к вам обращаться"); ok = false; }
  if (channel === "Telegram" && !/^@?[A-Za-z0-9_]{4,32}$/.test(c)) { setErr("contact", "Проверьте, пожалуйста, имя в Telegram, например @username"); ok = false; }
  if ((channel === "WhatsApp" || channel === "Телефон") && c.replace(/\D/g, "").length < 10) { setErr("contact", "Проверьте, пожалуйста, номер телефона"); ok = false; }
  if (channel === "E-mail" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) { setErr("contact", "Проверьте, пожалуйста, адрес e-mail"); ok = false; }
  if (!document.getElementById("agree").checked) { document.getElementById("agree-err").textContent = "Нужно согласие на обработку контактных данных"; ok = false; }
  return ok;
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  status.className = "status"; status.textContent = "";
  if (!validate()) return;
  submit.disabled = true; const label = submit.textContent; submit.textContent = "Отправляем…";
  const params = new URLSearchParams(location.search);
  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map(k => params.get(k) ? k + "=" + params.get(k) : "").filter(Boolean).join("&");
  const data = {
    name: form.name.value.trim(), channel: form.channel.value, contact: contact.value.trim(),
    goal: form.goal.value.trim(), website: form.website.value,
    source: utm || document.referrer || "direct", page: location.origin + location.pathname
  };
  try {
    if (!FORM_ENDPOINT) {
      await new Promise(r => setTimeout(r, 600));
      status.className = "status warn";
      status.textContent = "Тестовый режим: приём заявок ещё не подключён, данные никуда не отправлены.";
    } else {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" }, body: new URLSearchParams(data).toString() });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "bad response");
      form.hidden = true;
      const ok = document.getElementById("success"); ok.hidden = false; ok.focus();
      form.reset();
    }
  } catch (err) {
    status.className = "status bad";
    status.textContent = "Не получилось отправить заявку. Попробуйте ещё раз чуть позже.";
  } finally {
    submit.disabled = false; submit.textContent = label;
  }
});

// Появление блоков при прокрутке
const revealEls = document.querySelectorAll(".card,.step,.deal,.plan--card,.contact,.journey li,details,.connect,.terms,.feats li,.offer");
revealEls.forEach(el => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });
} else { revealEls.forEach(el => el.classList.add("in")); }

// Котёнок-помощник: выглядывает после прокрутки и исчезает у формы
const buddy = document.getElementById("buddy");
let buddyClosed = false;
document.getElementById("buddy-x").addEventListener("click", () => { buddyClosed = true; buddy.classList.remove("show"); });
buddy.hidden = false;
const signup = document.getElementById("signup");
function buddyTick() {
  const nearForm = signup.getBoundingClientRect().top < innerHeight * .6;
  buddy.classList.toggle("show", !buddyClosed && scrollY > 600 && !nearForm);
}
addEventListener("scroll", buddyTick, { passive: true }); buddyTick();

// Подсветка активного пункта меню
const navLinks = [...document.querySelectorAll('.nav a:not(.btn)')];
const secs = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ("IntersectionObserver" in window) {
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => so.observe(s));
}

(function(){
  var b=document.getElementById('video-play'),box=document.getElementById('video-box');
  if(!b||!box)return;
  b.addEventListener('click',function(){
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+box.dataset.id+'?autoplay=1&rel=0';
    f.title='Английский с нуля. Урок 1';
    f.allow='accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen=true;
    box.replaceChildren(f);
  });
})();
