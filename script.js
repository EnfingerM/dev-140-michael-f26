'use strict';

/* ==========================================================================
   Michael's Portfolio - shared script (linked from every page)
   Each feature only starts if its elements exist on the current page,
   so one file safely serves index.html, bio.html and Skeleton3.html.
   ========================================================================== */

const $ = (selector) => document.querySelector(selector);

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initDetailsToggle();
  initContactForm();
  initWeather();
  initSparks();
  initLightbox();
});

/* --------------------------------------------------------------------------
   Navigation: mark the link for the current page
   -------------------------------------------------------------------------- */
function initNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    if (link.getAttribute('href') === current) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* --------------------------------------------------------------------------
   1. Show / hide project details (index.html)
   -------------------------------------------------------------------------- */
function initDetailsToggle() {
  const toggleBtn = $('#toggle-btn');
  const detailsBox = $('#details-box');
  if (!toggleBtn || !detailsBox) return;

  toggleBtn.addEventListener('click', () => {
    const willShow = detailsBox.hidden;
    detailsBox.hidden = !willShow;
    toggleBtn.textContent = willShow ? 'Hide Details' : 'Show Details';
    toggleBtn.setAttribute('aria-expanded', String(willShow));
  });
}

/* --------------------------------------------------------------------------
   2. Contact form validation (index.html)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = $('#contact-form');
  const formStatus = $('#form-status');
  if (!form || !formStatus) return;

  const fields = [
    { input: $('#name'), errorEl: $('#name-error'), label: 'Name' },
    { input: $('#email'), errorEl: $('#email-error'), label: 'Email' },
    { input: $('#message'), errorEl: $('#message-error'), label: 'Message' }
  ];

  function validateField({ input, errorEl, label }) {
    const value = input.value.trim();
    let errorMessage = '';

    if (!value) {
      errorMessage = `${label} is required.`;
    } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errorMessage = 'Please enter a valid email address (e.g., name@example.com).';
    }

    errorEl.textContent = errorMessage;
    if (errorMessage) {
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    input.removeAttribute('aria-invalid');
    return true;
  }

  // Re-check a field as the user types, once it has been flagged
  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    formStatus.textContent = '';
    formStatus.className = '';

    // Validate every field (no short-circuit) so all errors show at once
    const results = fields.map((field) => ({ field, valid: validateField(field) }));
    const firstInvalid = results.find((r) => !r.valid);

    if (firstInvalid) {
      firstInvalid.field.input.focus();
      return;
    }

    formStatus.textContent = 'Success! Your message has been sent.';
    formStatus.className = 'status-banner success';
    form.reset();
  });
}

/* --------------------------------------------------------------------------
   3. Live weather from Open-Meteo (index.html)
   -------------------------------------------------------------------------- */
const WEATHER_LOCATION = { latitude: 30.47, longitude: -87.24 }; // Pensacola, FL

function describeWeather(code) {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rainy';
  if (code <= 77) return 'Snowy';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorms';
}

function initWeather() {
  const weatherBox = $('#weather-box');
  const refreshBtn = $('#refresh-weather-btn');
  if (!weatherBox || !refreshBtn) return;

  const params = new URLSearchParams({
    latitude: WEATHER_LOCATION.latitude,
    longitude: WEATHER_LOCATION.longitude,
    current: 'temperature_2m,weather_code,wind_speed_10m',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph'
  });
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?${params}`;

  async function loadWeather() {
    weatherBox.textContent = 'Updating weather...';
    refreshBtn.disabled = true;

    try {
      const response = await fetch(weatherUrl);
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

      const { current } = await response.json();
      if (!current) throw new Error('No weather data returned');

      const summary = document.createElement('p');
      summary.style.margin = '0';

      const temp = document.createElement('strong');
      temp.textContent = `${Math.round(current.temperature_2m)}°F`;

      const wind = document.createElement('small');
      wind.textContent = `Wind: ${Math.round(current.wind_speed_10m)} mph`;

      summary.append(temp, ` — ${describeWeather(current.weather_code)}`,
        document.createElement('br'), wind);
      weatherBox.replaceChildren(summary);
    } catch (error) {
      const alert = document.createElement('p');
      alert.setAttribute('role', 'alert');
      alert.style.cssText = 'color: #b91c1c; margin: 0;';
      alert.textContent = `Unable to load weather right now (${error.message}).`;
      weatherBox.replaceChildren(alert);
    } finally {
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener('click', loadWeather);
  loadWeather();
}

/* --------------------------------------------------------------------------
   4. Little Sparks: inspiration button + idea collector (index.html)
   -------------------------------------------------------------------------- */
const INSPIRATIONS = [
  'Start before you feel ready.',
  'Small steps still move you forward.',
  'Make something today, even if it is rough.',
  'Curiosity is a skill. Practice it.',
  'Every expert was once a beginner.',
  'Rest is part of the work.'
];

function initSparks() {
  const message = $('#spark-message');
  const sparkBtn = $('#spark-btn');
  const form = $('#idea-form');
  const input = $('#idea-input');
  const list = $('#idea-list');
  const status = $('#idea-status');
  if (!message || !sparkBtn || !form || !input || !list || !status) return;

  let lastIndex = -1;

  sparkBtn.addEventListener('click', () => {
    let index;
    do {
      index = Math.floor(Math.random() * INSPIRATIONS.length);
    } while (index === lastIndex && INSPIRATIONS.length > 1);
    lastIndex = index;
    message.textContent = INSPIRATIONS[index];
  });

  // Field turns green while it has text
  input.addEventListener('input', () => {
    input.classList.toggle('is-typing', input.value.trim() !== '');
  });

  function updateStatus() {
    const count = list.children.length;
    status.textContent = `${count} ${count === 1 ? 'idea' : 'ideas'} collected`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      return;
    }

    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = text;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn';
    removeBtn.textContent = 'Remove';
    removeBtn.setAttribute('aria-label', `Remove idea: ${text}`);
    removeBtn.addEventListener('click', () => {
      item.remove();
      updateStatus();
      input.focus();
    });

    item.append(label, removeBtn);
    list.append(item);

    form.reset();
    input.classList.remove('is-typing');
    input.focus();
    updateStatus();
  });
}

/* --------------------------------------------------------------------------
   5. Photo lightbox (Skeleton3.html)
   -------------------------------------------------------------------------- */
function initLightbox() {
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const closeBtn = $('#close-btn');
  const images = document.querySelectorAll('.image-grid img');
  if (!lightbox || !lightboxImg || !closeBtn || images.length === 0) return;

  function openImage(img) {
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightbox.showModal();
  }

  images.forEach((img) => {
    // Make each photo reachable and usable from the keyboard
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', () => openImage(img));
    img.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openImage(img);
      }
    });
  });

  closeBtn.addEventListener('click', () => lightbox.close());

  // Clicking the dark backdrop (the dialog itself) closes it
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}
