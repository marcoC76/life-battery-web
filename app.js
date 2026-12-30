const DEFAULTS = {
  birthDate: "2005-09-21",
  lifespan: 81.8,
};

const STORAGE_KEY = "life-battery-settings";

const birthDateInput = document.querySelector("#birth-date");
const lifespanInput = document.querySelector("#lifespan");
const form = document.querySelector("#settings-form");
const percentageOutput = document.querySelector("#percentage");
const todayOutput = document.querySelector("#today");
const battery = document.querySelector(".battery");
const batteryFill = document.querySelector(".battery-fill");

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      birthDate: saved?.birthDate || DEFAULTS.birthDate,
      lifespan: Number(saved?.lifespan) || DEFAULTS.lifespan,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function ordinal(year, month, day) {
  let n = 365 * (year - 1) +
    Math.floor((year - 1) / 4) -
    Math.floor((year - 1) / 100) +
    Math.floor((year - 1) / 400);
  const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  if (leap) monthLengths[1] = 29;
  for (let i = 0; i < month - 1; i += 1) n += monthLengths[i];
  return n + day;
}

function singaporeDate() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60_000;
  return new Date(utc + 8 * 60 * 60_000);
}

function dateParts(date) {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function calculate(settings, date) {
  const birth = settings.birthDate.split("-").map(Number);
  const parts = dateParts(date);
  const elapsedDays = ordinal(parts.year, parts.month, parts.day) -
    ordinal(birth[0], birth[1], birth[2]);
  const elapsed = 100 * elapsedDays / (settings.lifespan * 365.2425);
  return Math.max(0, elapsed);
}

function formatDate(date) {
  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ];
  const parts = dateParts(date);
  return `${parts.day} de ${months[parts.month - 1]} de ${parts.year}`;
}

function render() {
  const settings = loadSettings();
  const date = singaporeDate();
  const elapsed = calculate(settings, date);
  const displayed = elapsed > 100 ? 100 : elapsed;
  const text = `${displayed.toFixed(2)}%`;
  const parts = dateParts(date);
  const isoDate = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;

  percentageOutput.value = text;
  percentageOutput.textContent = text;
  todayOutput.textContent = formatDate(date);
  todayOutput.dateTime = isoDate;
  battery.setAttribute("aria-valuenow", displayed.toFixed(2));
  batteryFill.style.width = displayed >= 100 ? "calc(100% - 7px)" : `${displayed}%`;
}

function initialize() {
  const settings = loadSettings();
  birthDateInput.value = settings.birthDate;
  lifespanInput.value = String(settings.lifespan);
  render();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextSettings = {
      birthDate: birthDateInput.value,
      lifespan: Number(lifespanInput.value),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    render();
  });

  const now = new Date();
  const sgNow = singaporeDate();
  const nextMidnight = new Date(
    Date.UTC(sgNow.getUTCFullYear(), sgNow.getUTCMonth(), sgNow.getUTCDate() + 1, 0, 0, 1),
  );
  nextMidnight.setTime(nextMidnight.getTime() - 8 * 60 * 60_000);
  const localDelay = Math.max(1_000, nextMidnight.getTime() - now.getTime());
  window.setTimeout(() => {
    render();
    window.setInterval(render, 24 * 60 * 60_000);
  }, localDelay);
}

initialize();
