const pages = [
  { key: 'home', label: 'HOME', href: 'home.html', section: null },
  { key: 'dimensions', label: 'DIMENSIONS', href: 'dimensions.html', section: 'domains' },
  { key: 'trials', label: 'TRIALS', href: 'trials.html', section: 'timeline' },
  { key: 'prizes', label: 'PRIZES', href: 'prizes.html', section: 'prizes' },
  { key: 'chronicles', label: 'CHRONICLES', href: 'chronicles.html', section: 'stats' },
  { key: 'join', label: 'JOIN', href: 'join.html', section: 'register' },
  { key: 'contact', label: 'CONTACT', href: 'contact.html', section: 'contact' }
];
const currentPage = pages.find(page => page.key === document.body.dataset.page);
const nav = document.querySelector('#nav');
const drawer = document.querySelector('#drawer');
const overlay = document.querySelector('#drawerOverlay');
const content = document.querySelector('#page-content');

if (!currentPage || !currentPage.section) {
  throw new Error('Invalid standalone page configuration.');
}

document.title = `${currentPage.label.charAt(0)}${currentPage.label.slice(1).toLowerCase()} — Quantum Arena 2.0`;
nav.innerHTML = `
  <a class="logo serif" href="home.html">QUANTUM<b> 2.0</b></a>
  <ul>${pages.map(page => `<li><a href="${page.href}"${page === currentPage ? ' class="active" aria-current="page"' : ''}>${page.label}</a></li>`).join('')}</ul>
  <a class="btn nav-cta" href="join.html">Register Now</a>
  <button class="hamburger" id="ham" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
`;
drawer.innerHTML = `
  <button id="drawerClose" type="button" aria-label="Close menu"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
  <div class="drawer-eyebrow">NAVIGATION</div>
  <ul>${pages.map((page, index) => `<li><a href="${page.href}"${page === currentPage ? ' aria-current="page"' : ''}><span>${String(index).padStart(2, '0')}</span>${page.label}</a></li>`).join('')}</ul>
  <a class="btn p" href="join.html" style="margin-top:2rem;width:100%;justify-content:center">Register Now</a>
`;

const closeDrawer = () => {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  document.querySelector('#ham').setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

document.querySelector('#ham').addEventListener('click', () => {
  drawer.classList.add('open');
  overlay.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  document.querySelector('#ham').setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
});
document.querySelector('#drawerClose').addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', closeDrawer));
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
});
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40), { passive: true });

async function loadSection() {
  try {
    const response = await fetch('index.html?v=animations-restored');
    if (!response.ok) throw new Error(`Could not load site content (${response.status}).`);
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const section = source.getElementById(currentPage.section);
    if (!section) throw new Error(`The ${currentPage.label.toLowerCase()} section is missing from index.html.`);

    if (currentPage.key === 'chronicles') {
      section.querySelectorAll('.stat-n[data-target]').forEach(element => {
        element.textContent = element.dataset.target;
      });
    }

    if (currentPage.key === 'dimensions') {
      const problemStatementsLink = section.querySelector('#openAllPs');
      if (problemStatementsLink) {
        const link = document.createElement('a');
        link.className = 'btn b';
        link.href = 'join.html';
        link.textContent = 'Continue to Join';
        problemStatementsLink.replaceWith(link);
      }
    }

    if (currentPage.key === 'join') {
      const modal = source.querySelector('#regModal .q-modal-panel');
      const registerButton = section.querySelector('#openRegModal');
      if (modal && registerButton) {
        const formPanel = modal.cloneNode(true);
        formPanel.classList.add('registration-panel');
        formPanel.querySelector('.q-modal-close')?.remove();
        formPanel.querySelector('form')?.setAttribute('id', 'pageRegForm');
        const formHeading = document.createElement('h3');
        formHeading.className = 'serif registration-heading';
        formHeading.textContent = 'REGISTER YOUR PARTY';
        const formSection = document.createElement('div');
        formSection.id = 'registration-form';
        formSection.className = 'registration-form-wrap';
        formSection.append(formHeading, formPanel);
        section.append(formSection);
        registerButton.outerHTML = '<a class="btn p" href="#registration-form">Register Your Team</a>';
        const form = formSection.querySelector('#pageRegForm');
        const size = form.querySelector('#rfSize');
        const fee = form.querySelector('#rfFee');
        size.addEventListener('change', () => {
          fee.textContent = size.value === '6' ? '₹700' : '₹600';
        });
        form.addEventListener('submit', event => {
          event.preventDefault();
          const team = new FormData(form).get('team').toString().trim();
          const result = document.createElement('p');
          result.className = 'registration-result';
          result.setAttribute('role', 'status');
          result.textContent = `PASS RESERVED // ${team.toUpperCase()}`;
          form.querySelector('.registration-result')?.remove();
          form.append(result);
          form.reset();
          fee.textContent = '₹600';
        });
      }
    }

    if (currentPage.key === 'contact') {
      content.replaceWith(section);
    } else {
      content.append(section);
    }

    const revealTargets = section.querySelectorAll(
      '.fade, .rv, .card, .tl-item, .prize-card, .stat-item, .reg-card, .footer-col'
    );
    revealTargets.forEach((element, index) => {
      element.classList.add('page-reveal');
      element.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in', 'is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(element => revealObserver.observe(element));
  } catch (error) {
    console.error(error);
    content.innerHTML = '<p class="page-load-error">This page could not be loaded. Please try again.</p>';
  }
}

loadSection();
