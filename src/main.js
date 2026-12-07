const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
function closeMenu() { menuButton.setAttribute('aria-label','Open navigation'); mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  mobileNav.hidden = !open;
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || mobileNav.hidden) return;
  const restore = mobileNav.contains(document.activeElement);
  closeMenu();
  if (restore) menuButton.focus();
});
menuButton.closest('header').classList.add('nav-ready');
matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelectorAll('[data-project]').forEach(project => {
      project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter;
    });
  });
});

const projectData = {
  courtyard: { title: 'The Courtyard Study', category: 'ARCHITECTURE / CONCEPT STUDY', image: 'exterior', alt: 'A contemporary pale stone courtyard residence with timber screens', description: 'A study of solid and open space. Deep overhangs temper the light, timber screens add rhythm, and planted edges bring the landscape into the everyday experience of the home.', gallery: ['architectural', 'courtyard'] },
  living: { title: 'The Quiet Living Room', category: 'INTERIORS / CONCEPT STUDY', image: 'living', alt: 'Warm neutral living space with an indoor tree and a navy chair', description: 'An exploration of calm through material and proportion. Soft upholstery, natural stone and warm timber create a quiet backdrop, while one sculptural blue chair gives the room its own character.', gallery: ['dining', 'courtyard'] },
  dining: { title: 'A Place to Gather', category: 'INTERIORS / CONCEPT STUDY', image: 'dining', alt: 'An oval dining table in a light interior with a navy wall niche', description: 'A space for the simple pleasure of sharing a meal. Curved forms soften the room, an open connection to the outdoors brings in light, and a deep blue niche frames the daily ritual.', gallery: ['living', 'courtyard'] }
};
const imageAlts = { architectural: 'Architectural plans and elevations', courtyard: 'A sculptural staircase beside a planted internal courtyard', living: 'Warm living room concept', dining: 'Dining room with a curved navy niche' };
const projectDialog = document.querySelector('#project-dialog');
const enquiryDialog = document.querySelector('#enquiry-dialog');
const enquiryForm = document.querySelector('#enquiry-form');
function startBrief(projectType = '') {
  const type = enquiryForm.elements.namedItem('type');
  if (!type.value && projectType) type.value = projectType;
  openDialog(enquiryDialog);
}
function openDialog(dialog) {
  // Finish pending anchor scrolling before the native dialog moves focus.
  window.scrollTo({ top: window.scrollY, behavior: 'instant' });
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');
  dialog.showModal();
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) {
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    }
  });
});
function openProject(key) {
  if (!Object.hasOwn(projectData, key)) return;
  const project = projectData[key];
  // All strings here are authored constants; form input is never rendered as HTML.
  document.querySelector('#project-content').innerHTML = `
    <img class="dialog-hero" src="/assets/${project.image}.webp" alt="${project.alt}">
    <div class="dialog-copy">
      <h2 id="project-dialog-title">${project.title}</h2>
      <p>${project.description}</p>
      <div class="dialog-gallery">${project.gallery.map(name => `<img src="/assets/${name}.webp" alt="${imageAlts[name]}">`).join('')}</div>
      <p class="study-note">Illustrative concept study</p>
      <div class="study-dialog-actions">
        <button type="button" class="brief-action project-enquire">Start a similar project</button>
        <button type="button" class="study-action project-share">Copy study link</button>
        <span class="study-share-status" role="status"></span>
      </div>
    </div>`;
  projectDialog.setAttribute('aria-labelledby', 'project-dialog-title');
  projectDialog.querySelector('.project-enquire').addEventListener('click', () => {
    projectDialog.close();
    startBrief(key === 'courtyard' ? 'A new home' : 'Interior design');
  });
  projectDialog.querySelector('.project-share').addEventListener('click', async () => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('study', key);
    url.hash = 'work';
    const status = projectDialog.querySelector('.study-share-status');
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Study link copied.';
    } catch {
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = 'Open shareable study link';
      status.replaceChildren(link);
    }
  });
  openDialog(projectDialog);
  projectDialog.scrollTop = 0;
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project)));
const sharedStudy = new URLSearchParams(location.search).get('study');
if (sharedStudy) requestAnimationFrame(() => openProject(sharedStudy));

for (const id of ['hero-brief', 'open-enquiry', 'open-enquiry-text']) {
  document.getElementById(id).addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    startBrief();
  });
}
document.querySelector('#open-privacy').addEventListener('click', () => openDialog(document.querySelector('#privacy-dialog')));
document.querySelector('#enquiry-dialog').setAttribute('aria-label', 'Create a project brief');
document.querySelector('#privacy-dialog').setAttribute('aria-label', 'Privacy information');
const fieldMessages = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  type: 'Choose a project type.',
  message: 'Add a short description of your project.'
};
for (const [name, message] of Object.entries(fieldMessages)) {
  const field = enquiryForm.elements.namedItem(name);
  const error = document.createElement('small');
  error.id = `brief-${name}-error`;
  error.className = 'field-error';
  error.hidden = true;
  error.textContent = message;
  field.after(error);
  field.setAttribute('aria-describedby', error.id);
  function validate() {
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      field.setCustomValidity(field.value && !field.value.trim() ? message : '');
    }
    const invalid = !field.validity.valid;
    field.setAttribute('aria-invalid', String(invalid));
    error.hidden = !invalid;
  }
  field.addEventListener('blur', () => { if (field.value) validate(); });
  field.addEventListener('invalid', validate);
  field.addEventListener('input', () => {
    if (!error.hidden || field.validity.customError) validate();
  });
}
enquiryForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const text = `STUDIO AKÁSA — PROJECT BRIEF\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nProject type: ${data.get('type')}\n\nThe idea\n${data.get('message')}\n\nCreated with the Studio Akása website demo. This brief has not been sent. Share it with the studio through your preferred contact channel.\n`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url; link.download = 'studio-akasa-project-brief.txt'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#form-status').textContent = 'Your project brief is ready. Keep it to share with the studio — no information has been sent.';
});

const drawingSheets = {
  architectural: ['architecture-sheet', 'Plans, elevation and section', 'Site and floor plans, front elevation and building section'],
  working: ['working-sheet', 'Dimensions, schedules and details', 'Dimensioned floor plan, door and window schedules, stair drawings and a wall section'],
  structural: ['structural-sheet', 'Structure and foundations', 'Structural building section, column layout, foundation plan and beam details'],
  interior: ['interior-sheet', 'Furniture, lighting and finishes', 'Furniture, reflected ceiling and flooring plans with room elevations and joinery details'],
  exterior: ['visualisation-sheet', 'Exterior and interior visualisations', 'Rendered courtyard house, living room, dining room and stair with a walkthrough still'],
  timeline: ['timeline-sheet', 'Illustrative project schedule', 'Sample schedule from the brief and design through documentation, visualisation, coordination and handover']
};
const drawingPanels = document.querySelectorAll('.process-list details');
const processImage = document.querySelector('#process-image');
const drawingCaption = document.querySelector('#drawing-caption');
const drawingOpen = document.querySelector('#drawing-open');
let sheetAnimation;
processImage.addEventListener('load', () => {
  sheetAnimation?.cancel();
  if (!reducedMotion.matches) {
    sheetAnimation = processImage.animate(
      [{ opacity: .3, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }],
      { duration: 430, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
  }
});
drawingPanels.forEach(details => {
  details.querySelector('summary').addEventListener('click', event => {
    if (details.open) event.preventDefault();
  });
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    drawingPanels.forEach(other => { if (other !== details) other.open = false; });
    const [asset, caption, alt] = drawingSheets[details.dataset.drawing];
    const url = `/assets/${asset}.webp`;
    processImage.src = url;
    processImage.alt = alt;
    drawingCaption.textContent = caption;
    drawingOpen.href = url;
  });
});
document.querySelector('#year').textContent = String(new Date().getFullYear());

// Let the heading and drawing paint before compiling the interactive model.
requestAnimationFrame(() => requestAnimationFrame(async () => {
  try {
    const { initArchitecture } = await import('./model.js');
    initArchitecture();
  } catch (error) {
    document.querySelector('.drag-hint').textContent = 'Static drawing';
    console.info('Architectural drawing fallback active:', error.message);
  }
}));

