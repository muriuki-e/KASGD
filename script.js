const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

if (menuButton && navigation) {
  menuButton.type = 'button';
  navigation.setAttribute('aria-label', 'Main navigation');
  navigation.querySelectorAll('a.active').forEach((link) => {
    link.setAttribute('aria-current', 'page');
  });

  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.matches('a')) {
      navigation.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  if (navigation && navigation.classList.contains('open')) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }

  if (accessibilityTools.open) {
    accessibilityTools.open = false;
    accessibilityTools.querySelector('summary').focus();
  }
});

document.querySelectorAll('.year').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const accessibilityTools = document.createElement('details');
accessibilityTools.className = 'accessibility-tools';
accessibilityTools.innerHTML = `
  <summary aria-label="Accessibility settings" title="Accessibility settings">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10"></circle>
      <circle cx="12" cy="6.5" r="1.5"></circle>
      <path d="M6.5 10h11M12 10v5m0 0-3.5 4M12 15l3.5 4"></path>
    </svg>
  </summary>
  <div class="accessibility-panel" aria-label="Accessibility settings">
    <p class="eyebrow">Display settings</p>
    <div class="text-size-controls" role="group" aria-label="Text size controls">
      <button type="button" data-text-action="smaller" aria-label="Decrease text size">A−</button>
      <output data-text-size aria-live="polite">100%</output>
      <button type="button" data-text-action="larger" aria-label="Increase text size">A+</button>
      <button type="button" data-text-action="reset">Reset</button>
    </div>
    <label class="accessibility-option"><input type="checkbox" data-high-contrast> High contrast</label>
    <label class="accessibility-option"><input type="checkbox" data-reduce-motion> Reduce motion</label>
  </div>
`;
document.body.appendChild(accessibilityTools);

const rootElement = document.documentElement;
const textSizeOutput = accessibilityTools.querySelector('[data-text-size]');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotionControl = accessibilityTools.querySelector('[data-reduce-motion]');
let textScale = 100;

reduceMotionControl.checked = motionPreference.matches;
rootElement.dataset.motion = reduceMotionControl.checked ? 'reduced' : 'full';

accessibilityTools.addEventListener('click', (event) => {
  const action = event.target.closest('[data-text-action]');
  if (!action) return;

  if (action.dataset.textAction === 'larger') textScale = Math.min(130, textScale + 10);
  if (action.dataset.textAction === 'smaller') textScale = Math.max(90, textScale - 10);
  if (action.dataset.textAction === 'reset') textScale = 100;

  rootElement.style.fontSize = `${textScale}%`;
  textSizeOutput.value = `${textScale}%`;
  textSizeOutput.textContent = `${textScale}%`;
});

accessibilityTools.querySelector('[data-high-contrast]').addEventListener('change', (event) => {
  rootElement.classList.toggle('high-contrast', event.target.checked);
});

reduceMotionControl.addEventListener('change', () => {
  rootElement.dataset.motion = reduceMotionControl.checked ? 'reduced' : 'full';
});

const heroSlides = Array.from(document.querySelectorAll('.hero-home-slide'));
const heroSlideLabel = document.querySelector('.hero-art-label');
const heroLabels = [
  'Illustrative photo · Community dialogue',
  'Illustrative photo · Human rights training',
  'Illustrative photo · African community workshop',
  'Illustrative photo · Community meeting',
];

if (heroSlides.length > 1) {
  let activeSlide = 0;

  window.setInterval(() => {
    if (document.hidden || rootElement.dataset.motion === 'reduced' || motionPreference.matches) return;

    heroSlides[activeSlide].classList.remove('is-active');
    activeSlide = (activeSlide + 1) % heroSlides.length;
    heroSlides[activeSlide].classList.add('is-active');

    if (heroSlideLabel) {
      heroSlideLabel.textContent = heroLabels[activeSlide] || heroLabels[0];
    }
  }, 6500);
}
