function initializePage() {
  // Create the page content.
  const container = document.createElement('main');
  const heading = document.createElement('h1');
  const message = document.createElement('p');
  const changeButton = document.createElement('button');
  const inputLabel = document.createElement('label');
  const ideaInput = document.createElement('input');
  const hint = document.createElement('p');
  const ideaForm = document.createElement('form');
  const addButton = document.createElement('button');
  const ideaList = document.createElement('ul');
  const listStatus = document.createElement('p');

  heading.textContent = 'Little Sparks';
  message.textContent = 'Click below for a little inspiration.';
  message.setAttribute('aria-live', 'polite');

  changeButton.textContent = 'Give me inspiration';
  changeButton.type = 'button';

  inputLabel.textContent = 'Your idea: ';
  inputLabel.htmlFor = 'idea-input';

  ideaInput.id = 'idea-input';
  ideaInput.type = 'text';
  ideaInput.placeholder = 'Type an idea…';
  ideaInput.maxLength = 150;
  ideaInput.required = true;
  ideaInput.setAttribute('aria-describedby', 'input-hint');

  hint.id = 'input-hint';
  hint.textContent = 'The field turns green as you type.';

  addButton.textContent = 'Add idea';
  addButton.type = 'submit';

  listStatus.textContent = '0 ideas collected';
  listStatus.setAttribute('role', 'status');

  // Apply initial styles using JavaScript.
  Object.assign(container.style, {
    maxWidth: '600px',
    margin: '40px auto',
    padding: '24px',
    fontFamily: 'system-ui, sans-serif',
    lineHeight: '1.6',
    color: '#253b32'
  });

  Object.assign(ideaInput.style, {
    padding: '10px',
    margin: '8px',
    maxWidth: '100%',
    boxSizing: 'border-box',
    border: '2px solid #aab5ac',
    borderRadius: '6px',
    backgroundColor: '#ffffff'
  });

  ideaForm.appendChild(inputLabel);
  ideaForm.appendChild(ideaInput);
  ideaForm.appendChild(addButton);
  ideaForm.appendChild(hint);

  container.appendChild(heading);
  container.appendChild(message);
  container.appendChild(changeButton);
  container.appendChild(ideaForm);
  container.appendChild(ideaList);
  container.appendChild(listStatus);
  document.body.appendChild(container);

  async function getWeather(city) {
  try {
    // 1. Convert city name to coordinates
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found");
    }

    const { latitude, longitude, name } = geoData.results[0];

    // 2. Fetch current weather using the coordinates
    const weatherRes = await fetch(
      `https://open-meteo.com{latitude}&longitude=${longitude}&current_weather=true&temperature_unit=fahrenheit`
    );
    
    if (!weatherRes.ok) {
      throw new Error(`HTTP error: ${weatherRes.status}`);
    }

    const weatherData = await weatherRes.json();
    console.log(`Current weather in ${name}:`, weatherData.current_weather);
    return weatherData.current_weather;

  } catch (error) {
    console.error("Failed to fetch weather:", error.message);
  }
}

getWeather("Pensacola");

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeBtn = document.getElementById('close-btn');

// Open modal when any grid image is clicked
document.querySelectorAll('.image-grid img').forEach(img => {
  img.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.showModal();
  });
});

// Close when clicking the X button
closeBtn.addEventListener('click', () => lightbox.close());

// Close when clicking the dark backdrop outside the image
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.close();
});
