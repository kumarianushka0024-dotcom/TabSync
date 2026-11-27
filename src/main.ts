
import './style.css';
import type { UserSettings } from './types/settings';
import { loadSettings, saveSettings } from './services/storage';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="container">
    <header class="header">
      <h1 id="appTitle">TabSync</h1>
      <p id="subtitle">Manage your preferences across every browser tab.</p>
    </header>

    <section class="settings-card">
      <h2 id="appearanceTitle">Appearance</h2>

      <div class="setting">
        <div>
          <h3 id="darkTitle">Dark Mode</h3>
          <p id="darkDescription">Switch between light and dark themes.</p>
        </div>
        <label class="switch">
          <input type="checkbox" id="darkMode">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting">
        <div>
          <h3 id="languageTitle">Language</h3>
          <p id="languageDescription">Choose your preferred language.</p>
        </div>
        <select id="language">
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="fr">French</option>
          <option value="es">Spanish</option>
        </select>
      </div>

      <div class="setting">
        <div>
          <h3 id="fontTitle">Font Size</h3>
          <p id="fontDescription">Adjust the text size.</p>
        </div>
        <div class="font-control">
          <input type="range" id="fontSize" min="12" max="24" value="16">
          <span id="fontValue">16px</span>
        </div>
      </div>
    </section>

    <footer>
      <p id="footerText">TabSync • Multi-Tab Settings Synchronization</p>
      <p id="syncStatus">Settings saved locally</p>
<p id="syncTime">Sync time: Waiting for update...</p>
    </footer>
  </main>
`;

let settings: UserSettings = loadSettings();

const darkModeToggle = document.querySelector<HTMLInputElement>('#darkMode')!;
const languageSelect = document.querySelector<HTMLSelectElement>('#language')!;
const fontSizeSlider = document.querySelector<HTMLInputElement>('#fontSize')!;
const fontValue = document.querySelector<HTMLSpanElement>('#fontValue')!;
const syncStatus = document.querySelector<HTMLParagraphElement>('#syncStatus')!;
const syncTimeDisplay =
  document.querySelector<HTMLParagraphElement>('#syncTime')!;
// Create a communication channel between browser tabs
const channel = new BroadcastChannel('tabsync-channel');
const tabId = crypto.randomUUID();

// Track update order
let logicalClock = 0;

let lastVersion = {
  counter: 0,
  tabId: ''
};

// Translations for four languages
const translations = {
  en: {
    subtitle: 'Manage your preferences across every browser tab.',
    appearance: 'Appearance',
    dark: 'Dark Mode',
    darkDesc: 'Switch between light and dark themes.',
    language: 'Language',
    languageDesc: 'Choose your preferred language.',
    font: 'Font Size',
    fontDesc: 'Adjust the text size.',
    footer: 'TabSync • Multi-Tab Settings Synchronization',
    status: 'Settings saved locally'
  },
  hi: {
    subtitle: 'अपने ब्राउज़र टैब की सेटिंग्स प्रबंधित करें।',
    appearance: 'दिखावट',
    dark: 'डार्क मोड',
    darkDesc: 'लाइट और डार्क थीम के बीच बदलें।',
    language: 'भाषा',
    languageDesc: 'अपनी पसंदीदा भाषा चुनें।',
    font: 'फ़ॉन्ट आकार',
    fontDesc: 'टेक्स्ट का आकार बदलें।',
    footer: 'TabSync • मल्टी-टैब सेटिंग्स सिंक्रोनाइज़ेशन',
    status: 'सेटिंग्स स्थानीय रूप से सहेजी गईं'
  },
  fr: {
    subtitle: 'Gérez vos préférences dans tous vos onglets.',
    appearance: 'Apparence',
    dark: 'Mode sombre',
    darkDesc: 'Passez du thème clair au thème sombre.',
    language: 'Langue',
    languageDesc: 'Choisissez votre langue préférée.',
    font: 'Taille de police',
    fontDesc: 'Ajustez la taille du texte.',
    footer: 'TabSync • Synchronisation multi-onglets',
    status: 'Paramètres enregistrés localement'
  },
  es: {
    subtitle: 'Administra tus preferencias en todas las pestañas.',
    appearance: 'Apariencia',
    dark: 'Modo oscuro',
    darkDesc: 'Cambia entre temas claros y oscuros.',
    language: 'Idioma',
    languageDesc: 'Elige tu idioma preferido.',
    font: 'Tamaño de fuente',
    fontDesc: 'Ajusta el tamaño del texto.',
    footer: 'TabSync • Sincronización entre pestañas',
    status: 'Configuración guardada localmente'
  }
};

// Change dashboard text based on selected language
function applyLanguage(): void {
  const t = translations[settings.language as keyof typeof translations]
    || translations.en;

  document.querySelector('#subtitle')!.textContent = t.subtitle;
  document.querySelector('#appearanceTitle')!.textContent = t.appearance;
  document.querySelector('#darkTitle')!.textContent = t.dark;
  document.querySelector('#darkDescription')!.textContent = t.darkDesc;
  document.querySelector('#languageTitle')!.textContent = t.language;
  document.querySelector('#languageDescription')!.textContent = t.languageDesc;
  document.querySelector('#fontTitle')!.textContent = t.font;
  document.querySelector('#fontDescription')!.textContent = t.fontDesc;
  document.querySelector('#footerText')!.textContent = t.footer;
  syncStatus.textContent = t.status;
}

// Apply all settings
function applySettings(): void {
  document.body.classList.toggle('dark-mode', settings.darkMode);
  document.body.style.fontSize = `${settings.fontSize}px`;

  darkModeToggle.checked = settings.darkMode;
  languageSelect.value = settings.language;
  fontSizeSlider.value = String(settings.fontSize);
  fontValue.textContent = `${settings.fontSize}px`;

  applyLanguage();
}

// Save settings

function updateSettings(): void {
  saveSettings(settings);

  // Increase the logical clock
  logicalClock++;

  // Create a version for this update
  lastVersion = {
    counter: logicalClock,
    tabId: tabId
  };

  // Send settings and version to other tabs
  channel.postMessage({
  settings: settings,
  version: lastVersion,
  sentAt: Date.now()
});

  applySettings();
}


// Listen for updates from other browser tabs

channel.addEventListener('message', (event) => {
  const message = event.data;

  if (!message || !message.settings || !message.version) {
    return;
  }
  if (
  typeof message.sentAt !== 'number' ||
  !Number.isFinite(message.sentAt)
) {
  return;
}

  const receivedSettings = message.settings;
  const receivedVersion = message.version;

  // Validate received settings
  if (
    typeof receivedSettings.darkMode !== 'boolean' ||
    !['en', 'hi', 'fr', 'es'].includes(receivedSettings.language) ||
    typeof receivedSettings.fontSize !== 'number' ||
    !Number.isFinite(receivedSettings.fontSize) ||
    receivedSettings.fontSize < 12 ||
    receivedSettings.fontSize > 24
  ) {
    return;
  }

  // Validate version information
  if (
    !Number.isSafeInteger(receivedVersion.counter) ||
    receivedVersion.counter < 1 ||
    typeof receivedVersion.tabId !== 'string'
  ) {
    return;
  }

  // Update logical clock
  logicalClock = Math.max(logicalClock, receivedVersion.counter);

  // Determine whether the incoming update is newer
  const isNewer =
    receivedVersion.counter > lastVersion.counter ||
    (
      receivedVersion.counter === lastVersion.counter &&
      receivedVersion.tabId > lastVersion.tabId
    );

  if (!isNewer) {
    return;
  }
  // Calculate cross-tab synchronization time
const syncTime = Date.now() - message.sentAt;

syncTimeDisplay.textContent = `Sync time: ${syncTime} ms`;

  // Accept the newer update
  lastVersion = receivedVersion;
  settings = receivedSettings;

  saveSettings(settings);
  applySettings();
});


// Dark Mode
darkModeToggle.addEventListener('change', () => {
  settings.darkMode = darkModeToggle.checked;
  updateSettings();
});

// Language
languageSelect.addEventListener('change', () => {
  settings.language = languageSelect.value;
  updateSettings();
});

// Font Size
fontSizeSlider.addEventListener('input', () => {
  settings.fontSize = Number(fontSizeSlider.value);
  updateSettings();
});

// Load saved preferences
applySettings();

