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

(function(){
  var c=document.getElementById('snow'),t=document.getElementById('snowtoggle');
  if(!c||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var x=c.getContext('2d'),W,H,fl=[],on=true,dpr=Math.min(window.devicePixelRatio||1,2);
  function size(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(120,W/10));while(fl.length<n)fl.push(mk(true));fl.length=n;}
  function mk(r){return{x:Math.random()*W,y:r?Math.random()*H:-10,r:1.5+Math.random()*3.5,s:.4+Math.random()*1.1,p:Math.random()*6.28,w:.01+Math.random()*.02}}
  function draw(){
    x.clearRect(0,0,W,H);
    if(on){x.fillStyle='rgba(255,255,255,.92)';x.shadowColor='rgba(216,70,122,.35)';x.shadowBlur=4;
      for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.s;f.p+=f.w;f.x+=Math.sin(f.p)*.6;
        if(f.y>H+10||f.x<-10||f.x>W+10){fl[i]=mk(false);fl[i].x=Math.random()*W;continue}
        x.beginPath();x.arc(f.x,f.y,f.r,0,6.28);x.fill();}}
    requestAnimationFrame(draw);
  }
  addEventListener('resize',size);size();draw();
  t.addEventListener('click',function(){on=!on;t.setAttribute('aria-pressed',on);});
})();

(function(){
  var g=document.getElementById('advent-grid'),card=document.getElementById('advent-card');
  if(!g)return;
  var D=[["snow","снег","It is snowing.","Идёт снег."],["winter","зима","I like winter.","Я люблю зиму."],["cold","холодный","It is cold today.","Сегодня холодно."],["hat","шапка","This is my hat.","Это моя шапка."],["scarf","шарф","I have a red scarf.","У меня красный шарф."],["gift","подарок","This gift is for you.","Этот подарок для тебя."],["tree","ёлка, дерево","The New Year tree is big.","Новогодняя ёлка большая."],["star","звезда","The star is on the tree.","Звезда на ёлке."],["candle","свеча","I see a candle.","Я вижу свечу."],["cookie","печенье","I like cookies.","Я люблю печенье."],["friend","друг","You are my friend.","Ты мой друг."],["family","семья","I love my family.","Я люблю свою семью."],["snowman","снеговик","We make a snowman.","Мы лепим снеговика."],["warm","тёплый","The tea is warm.","Чай тёплый."],["party","вечеринка","We have a party.","У нас вечеринка."],["Happy New Year!","С Новым годом!","Happy New Year, my friend!","С Новым годом, мой друг!"],["wish","желание","Make a wish!","Загадай желание!"],["sweet","сладкий","This cake is sweet.","Этот торт сладкий."],["Merry Christmas!","С Рождеством!","Merry Christmas to you!","С Рождеством тебя!"],["lights","огни, гирлянда","I see colorful lights.","Я вижу разноцветные огни."],["night","ночь","It is a long night.","Это долгая ночь."],["dance","танцевать","We dance together.","Мы танцуем вместе."],["Thank you!","Спасибо!","Thank you for the gift!","Спасибо за подарок!"],["See you next year!","До встречи в следующем году!","See you next year, friends!","До встречи в следующем году, друзья!"],["holiday","праздник","It is a happy holiday.","Это весёлый праздник."],["card","открытка","I write a card.","Я пишу открытку."],["mittens","варежки","My mittens are warm.","Мои варежки тёплые."],["sleigh","сани","The sleigh is fast.","Сани быстрые."],["skate","кататься на коньках","We skate in winter.","Мы катаемся на коньках зимой."],["bell","колокольчик","The bell is ringing.","Звенит колокольчик."],["joy","радость","Winter brings joy.","Зима приносит радость."]];
  var now=new Date(),today=now.getMonth()===11?now.getDate():(now.getMonth()===0?99:0);
  var q=location.search.match(/advent=(\d+)/);if(q)today=+q[1];
  if(now.getMonth()!==11&&!q)today=99;
  D.forEach(function(d,i){
    var n=i+1,b=document.createElement('button');
    b.type='button';b.className='door';b.setAttribute('role','listitem');
    b.innerHTML='<span>'+n+'</span>';
    if(n>today){b.disabled=true;b.setAttribute('aria-label','Дверца '+n+' откроется '+n+' декабря');b.title='Откроется '+n+' декабря';}
    else{b.setAttribute('aria-label','Открыть дверцу '+n);if(n===today)b.classList.add('is-today');
      b.addEventListener('click',function(){
        g.querySelectorAll('.is-open').forEach(function(e){e.classList.remove('is-open')});
        b.classList.add('is-open');
        card.innerHTML='<span class="advent__day">Дверца '+n+'</span><p class="advent__word">'+d[0]+'</p><p class="advent__tr">'+d[1]+'</p><p class="advent__ex">'+d[2]+'<em>'+d[3]+'</em></p><a class="btn advent__cta" href="#signup">Хочу больше: первое занятие бесплатно</a>';
        card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
      });}
    g.appendChild(b);
  });
  var cur=g.querySelector('.is-today');if(cur)cur.click();
})();

// Отзывы
// Опубликованные отзывы показываются в блоке «Отзывы учеников».
// Пустой список — на сайте видна заглушка «Пока отзывов нет». Новые отзывы приходят
// в лист «Отзывы» Google-таблицы, после проверки перенесите их сюда:
// { name: 'Анна', rating: 5, text: 'Сначала боялась говорить…' }
const REVIEWS = [];

(function(){
  const list = document.getElementById('reviews-list');
  if (!list) return;
  const empty = document.getElementById('reviews-empty');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  if (REVIEWS.length) {
    if (empty) empty.hidden = true;
    list.innerHTML = REVIEWS.map(r => {
      const rating = Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5));
      const stars = '<span class="on" aria-hidden="true">' + '★'.repeat(rating) + '</span>' +
                    '<span class="off" aria-hidden="true">' + '★'.repeat(5 - rating) + '</span>';
      return '<article class="review">' +
        '<p class="review__stars" aria-label="Оценка ' + rating + ' из 5">' + stars + '</p>' +
        '<p class="review__text">' + esc(r.text) + '</p>' +
        '<p class="review__author">' + esc(r.name) + '</p>' +
      '</article>';
    }).join('');
  }

  const modal = document.getElementById('review-modal');
  const openBtn = document.getElementById('review-open');
  const form = document.getElementById('review-form');
  if (!modal || !openBtn || !form) return;

  const statusEl = document.getElementById('review-status');
  const submitBtn = document.getElementById('review-submit');
  let lastFocus = null;

  const setErr = (id, msg) => {
    const el = document.getElementById(id + '-err'); if (!el) return;
    el.textContent = msg;
    const f = document.getElementById(id);
    if (f && f.closest('.field')) f.closest('.field').classList.toggle('invalid', !!msg);
  };

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    statusEl.className = 'status'; statusEl.textContent = '';
    document.getElementById('reviewer').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // Ошибку убираем, как только человек начал править поле.
  document.getElementById('reviewer').addEventListener('input', () => setErr('reviewer', ''));
  document.getElementById('reviewtext').addEventListener('input', () => setErr('reviewtext', ''));
  document.getElementById('review-agree').addEventListener('change', () => { document.getElementById('review-agree-err').textContent = ''; });

  openBtn.addEventListener('click', openModal);
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  modal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...modal.querySelectorAll('button, input, textarea, a[href]')].filter(el => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    statusEl.className = 'status'; statusEl.textContent = '';
    const name = document.getElementById('reviewer').value.trim();
    const text = document.getElementById('reviewtext').value.trim();
    let ok = true;
    setErr('reviewer', ''); setErr('reviewtext', '');
    document.getElementById('review-agree-err').textContent = '';
    if (name.length < 2) { setErr('reviewer', 'Напишите, пожалуйста, как вас подписать'); ok = false; }
    if (text.length < 20) { setErr('reviewtext', 'Расскажите чуть подробнее — хотя бы 20 символов'); ok = false; }
    if (!document.getElementById('review-agree').checked) { document.getElementById('review-agree-err').textContent = 'Нужно согласие на публикацию отзыва'; ok = false; }
    if (!ok) return;

    submitBtn.disabled = true;
    const label = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем…';
    const data = {
      kind: 'review', name: name, rating: form.rating.value, text: text,
      website: form.website.value, page: location.origin + location.pathname
    };
    try {
      if (!FORM_ENDPOINT) {
        await new Promise(r => setTimeout(r, 600));
        statusEl.className = 'status warn';
        statusEl.textContent = 'Тестовый режим: приём отзывов ещё не подключён, отзыв никуда не отправлен.';
      } else {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: new URLSearchParams(data).toString() });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error || 'bad response');
        statusEl.className = 'status ok';
        statusEl.textContent = 'Спасибо! Отзыв отправлен — опубликуем его после проверки.';
        form.reset();
      }
    } catch (err) {
      statusEl.className = 'status bad';
      statusEl.textContent = 'Не получилось отправить отзыв. Попробуйте ещё раз чуть позже.';
    } finally {
      submitBtn.disabled = false; submitBtn.textContent = label;
    }
  });
})();
