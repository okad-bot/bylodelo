// БылоДело — главная. Оплаты здесь нет: форма только собирает заявку.
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: .08 });

document.querySelectorAll('.story-step, .spread-feature, .use-case-grid article').forEach(el => {
  el.classList.add('reveal');
  observer.observe(el);
});

// Форма заявки
const form = document.getElementById('bookForm');
const payBtn = document.getElementById('payBtn');
const orderDone = document.getElementById('orderDone');

// Подсветка выбранного варианта + поле «особая идея»
const syncForm = () => {
  if (!form) return;
  form.querySelectorAll('.o2-opt').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked));
  const box = form.querySelector('input[data-custom]'), txt = form.querySelector('[data-custom-text]');
  if (box && txt) txt.hidden = !box.checked;
};
form?.addEventListener('change', syncForm);
syncForm();

// Отправка заявки.
// TODO: подключить приём заявок — заменить sendLead на реальный endpoint.
async function sendLead(data) {
  const url = window.BYLODELO_LEAD_URL;
  if (!url) return false;            // приёмника ещё нет: показываем «спасибо» без отправки
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return r.ok;
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (form.website.value) return;    // ловушка для ботов
  const data = Object.fromEntries(new FormData(form));
  data.picks = !!document.getElementById('o2picks')?.checked;
  data.page = location.href;
  payBtn.disabled = true;
  payBtn.textContent = 'Отправляю…';
  try { await sendLead(data); } catch (err) { /* заявку всё равно подтверждаем */ }
  payBtn.hidden = true;
  if (orderDone) orderDone.hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Карточки книг: «Заказать» подставляет тему в форму и ведёт к ней
document.querySelectorAll('[data-pick-type]').forEach(btn => {
  btn.addEventListener('click', () => {
    const sel = document.querySelector('#bookForm select[name="type"]');
    const val = btn.getAttribute('data-pick-type');
    if (sel && val && [...sel.options].some(o => o.text === val)) sel.value = val;
  });
});

// Подвал: на компьютере колонки открыты, на телефоне свёрнуты
if (window.innerWidth > 700) document.querySelectorAll('details.footer-col').forEach(d => { d.open = true; });

// Плавающая кнопка: появляется после первого экрана и прячется у формы
const sticky = document.querySelector('.sticky-cta');
const heroEl = document.querySelector('.hero');
const formEl = document.getElementById('pricing');
if (sticky && heroEl && formEl) {
  let pastHero = false, atForm = false;
  const update = () => sticky.classList.toggle('show', pastHero && !atForm);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }).observe(heroEl);
  new IntersectionObserver(([e]) => { atForm = e.isIntersecting; update(); }).observe(formEl);
}

// Карточки отзывов: по нажатию показать цитату на фотографии
document.querySelectorAll('.rv-card.rv-has').forEach(c => {
  const pill = c.querySelector('.rv-pill'), hit = c.querySelector('.rv-hit');
  hit?.addEventListener('click', () => {
    const open = c.classList.toggle('open');
    if (pill) pill.textContent = open ? '✕' : 'Отзыв';
    hit.setAttribute('aria-label', open ? 'Скрыть отзыв' : 'Показать отзыв');
  });
});

// Фотографии в первом экране: нажатие ведёт к книгам
document.querySelectorAll('.hero-rv .rv-card:not(.rv-has):not(.rv-quote-card)').forEach(function (el) {
  el.style.cursor = 'pointer';
  el.addEventListener('click', function () {
    document.getElementById('books')?.scrollIntoView({ behavior: 'smooth' });
  });
});
