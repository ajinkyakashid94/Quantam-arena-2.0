const nav = document.querySelector('#nav');
const drawer = document.querySelector('#drawer');
const overlay = document.querySelector('#drawerOverlay');
const menuButton = document.querySelector('#ham');
const closeButton = document.querySelector('#drawerClose');

const closeDrawer = () => {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  menuButton.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

menuButton.addEventListener('click', () => {
  drawer.classList.add('open');
  overlay.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  menuButton.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
});
closeButton.addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', closeDrawer));
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
});
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });
