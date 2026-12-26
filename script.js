const header = document.querySelector('.site-header');
const menu = header.querySelector('.site-nav');
const toggle = header.querySelector('.nav-toggle');
const navLinks = header.querySelectorAll('.site-nav a, .header-actions a');
const mobile = matchMedia('(max-width: 1020px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => reduced.matches ? 'instant' : 'smooth';

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
}
toggle.hidden = false;
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
});

const rail = document.querySelector('.posters');
const cards = Array.from(rail.querySelectorAll('a'));
const panels = cards.map(card => document.querySelector(card.hash));
const pager = document.querySelector('.pager');
const current = pager.querySelector('b');
let active = 0;

function choose(index, behavior) {
  active = (index + cards.length) % cards.length;
  cards.forEach((card, i) => {
    panels[i].hidden = i !== active;
    if (i === active) card.setAttribute('aria-current', 'true');
    else card.removeAttribute('aria-current');
  });
  current.textContent = String(active + 1).padStart(2,'0');
  if (rail.scrollWidth > rail.clientWidth) {
    const card = cards[active].getBoundingClientRect();
    const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
    rail.scrollBy({left:card.left + card.width / 2 - center, behavior});
  }
}
function followHash() {
  const index = cards.findIndex(card => card.hash === location.hash);
  if (index >= 0) {
    choose(index, 'instant');
    panels[index].scrollIntoView({block:'start',behavior:'instant'});
  }
}
choose(0, 'instant');
followHash();
window.addEventListener('hashchange', followHash);
function selectFromPage(i) {
  choose(i, motion());
  // Preserve a shareable URL without filling the browser history on every switch.
  if (location.protocol.startsWith('http')) history.replaceState(null, '', cards[active].hash);
  const bottom = panels[active].getBoundingClientRect().bottom;
  const top = rail.getBoundingClientRect().top;
  const space = innerHeight - header.offsetHeight;
  if (bottom > innerHeight && space >= bottom - top + 24) {
    window.scrollBy({top:bottom - innerHeight + 20,behavior:motion()});
  } else if (bottom > innerHeight && space < bottom - top + 24) {
    panels[active].scrollIntoView({block:'nearest',behavior:motion()});
  }
}
cards.forEach((card, i) => card.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  selectFromPage(i);
}));
pager.hidden = false;
pager.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => selectFromPage(active + Number(button.dataset.step)));
});

const sections = Array.from(navLinks, link => document.querySelector(link.hash))
  .sort((a, b) => a.offsetTop - b.offsetTop);
let pending = false;
function updateNav() {
  pending = false;
  const pos = header.offsetHeight + Math.min(180, innerHeight / 4);
  const visible = sections.filter(section => section.getBoundingClientRect().top <= pos);
  let here = visible.at(-1) || sections[0];
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    here = location.hash === '#sponsor' ? document.querySelector('#sponsor') : document.querySelector('#banlist');
  navLinks.forEach(link => {
    if (link.hash === '#' + here.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleNav() {
  if (!pending) requestAnimationFrame(updateNav);
  pending = true;
}
window.addEventListener('scroll', scheduleNav, {passive:true});
window.addEventListener('resize', scheduleNav);
window.addEventListener('hashchange', scheduleNav);
updateNav();

const copy = document.getElementById('copy-email');
const address = document.getElementById('email');
const statusLine = document.getElementById('copy-status');
let dismiss;
copy.hidden = false;
copy.addEventListener('click', async () => {
  clearTimeout(dismiss);
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    statusLine.textContent = '已複製合作信箱';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    statusLine.textContent = '已選取信箱，請手動複製';
  }
  dismiss = setTimeout(() => { statusLine.textContent = ''; }, 4000);
});
