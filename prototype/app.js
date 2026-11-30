const app = document.querySelector("#app");
const bookingCount = document.querySelector("#booking-count");
const today = new Date();
today.setDate(today.getDate() + 1);
const defaultDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

let activeView = "search";
let selectedRoomId = null;
let searchCriteria = { date: defaultDate, start: "10:00", end: "11:00", capacity: 0, campus: "all", building: "all", equipment: [] };
let message = "";

function isAvailable(roomId, date, start, end) {
  return !bookings.some((booking) =>
    booking.roomId === roomId &&
    booking.date === date &&
    booking.status === "confirmed" &&
    start < booking.end &&
    end > booking.start
  );
}

function formatDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`));
}

function updateBookingCount() {
  const count = bookings.filter((booking) => booking.status === "confirmed" && booking.owner === "Du").length;
  bookingCount.textContent = String(count);
}

function setView(view) {
  activeView = view;
  selectedRoomId = null;
  message = "";
  render();
}

function buildingsForCampus(campus) {
  if (campus !== "all") return campusBuildings[campus] ?? [];
  return [...new Set(Object.values(campusBuildings).flat())].sort();
}

function buildingOptions(campus, selectedBuilding) {
  const buildings = buildingsForCampus(campus);
  const selected = buildings.includes(selectedBuilding) ? selectedBuilding : "all";
  return `
    <option value="all">Alle Gebäude</option>
    ${buildings.map((building) => `<option value="${building}" ${building === selected ? "selected" : ""}>Gebäude ${building}</option>`).join("")}
  `;
}

function renderSearch() {
  app.innerHTML = `
    <section class="intro">
      <p class="eyebrow">Dein Platz zum Lernen</p>
      <h1>Finde einen freien Raum.</h1>
      <p>Wähle einen Zeitraum und wir zeigen dir passende Lernräume.</p>
    </section>
    <form id="search-form" class="search-panel">
      <div class="field">
        <label for="date">Datum</label>
        <input id="date" name="date" type="date" min="${defaultDate}" value="${searchCriteria.date}" required>
      </div>
      <div class="field">
        <label for="start">Von</label>
        <input id="start" name="start" type="time" value="${searchCriteria.start}" required>
      </div>
      <div class="field">
        <label for="end">Bis</label>
        <input id="end" name="end" type="time" value="${searchCriteria.end}" required>
      </div>
      <div class="field">
        <label for="capacity">Raumgröße</label>
        <select id="capacity" name="capacity">
          <option value="0">Alle Raumgrößen</option>
          <option value="20">Mind. 20 Plätze</option>
          <option value="40">Mind. 40 Plätze</option>
          <option value="60">Mind. 60 Plätze</option>
        </select>
      </div>
      <div class="field">
        <label for="campus">Campus</label>
        <select id="campus" name="campus">
          <option value="all">Alle Campusse</option>
          <option value="Treskowallee">Campus Treskowallee</option>
          <option value="Wilhelminenhof">Campus Wilhelminenhof</option>
        </select>
      </div>
      <div class="field">
        <label for="building">Gebäude</label>
        <select id="building" name="building">${buildingOptions(searchCriteria.campus, searchCriteria.building)}</select>
      </div>
      <fieldset class="equipment-field">
        <legend>Wunschausstattung</legend>
        <label class="check-option"><input type="checkbox" name="equipment" value="Whiteboard"> Whiteboard</label>
        <label class="check-option"><input type="checkbox" name="equipment" value="Bildschirm"> Bildschirm</label>
      </fieldset>
      <button class="button button-primary search-button" type="submit">Freie Räume anzeigen <span aria-hidden="true">→</span></button>
    </form>
    <div id="results"></div>
  `;

  const capacitySelect = app.querySelector("#capacity");
  capacitySelect.value = String(searchCriteria.capacity);
  const campusSelect = app.querySelector("#campus");
  campusSelect.value = searchCriteria.campus;
  const buildingSelect = app.querySelector("#building");
  campusSelect.addEventListener("change", () => {
    const selectedBuilding = buildingsForCampus(campusSelect.value).includes(buildingSelect.value)
      ? buildingSelect.value
      : "all";
    buildingSelect.innerHTML = buildingOptions(campusSelect.value, selectedBuilding);
    buildingSelect.value = selectedBuilding;
  });
  app.querySelectorAll('input[name="equipment"]').forEach((input) => {
    input.checked = searchCriteria.equipment.includes(input.value);
  });

  app.querySelector("#search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const date = formData.get("date");
    const start = formData.get("start");
    const end = formData.get("end");
    if (start >= end) {
      showMessage("Die Endzeit muss nach der Startzeit liegen.", "error");
      return;
    }

    searchCriteria = {
      date,
      start,
      end,
      capacity: Number(formData.get("capacity")),
      campus: formData.get("campus"),
      building: formData.get("building"),
      equipment: formData.getAll("equipment")
    };
    message = "";
    renderResults();
  });

  if (message) showMessage(message, "error");
}

function renderResults() {
  const results = document.querySelector("#results");
  const matchingRooms = rooms.filter((room) =>
    room.capacity >= searchCriteria.capacity &&
    (searchCriteria.campus === "all" || room.campus === searchCriteria.campus) &&
    (searchCriteria.building === "all" || room.building === searchCriteria.building) &&
    searchCriteria.equipment.every((item) => room.equipment.includes(item)) &&
    isAvailable(room.id, searchCriteria.date, searchCriteria.start, searchCriteria.end)
  );

  if (matchingRooms.length === 0) {
    results.innerHTML = `
      <section class="results-section">
        <div class="section-heading"><div><p class="eyebrow">Suchergebnis</p><h2>Keine passenden Räume</h2></div></div>
        <div class="empty-state"><span class="empty-icon" aria-hidden="true">⌕</span><h3>Für diesen Zeitraum ist nichts frei.</h3><p>Versuche es mit einer anderen Uhrzeit oder passe deine Filter an.</p></div>
      </section>
    `;
    return;
  }

  results.innerHTML = `
    <section class="results-section">
      <div class="section-heading">
        <div><p class="eyebrow">Suchergebnis</p><h2>${matchingRooms.length} ${matchingRooms.length === 1 ? "Raum" : "Räume"} verfügbar</h2></div>
        <p class="result-date">${formatDate(searchCriteria.date)}<br>${searchCriteria.start}–${searchCriteria.end}</p>
      </div>
      <div class="room-grid">
        ${matchingRooms.map((room) => `
          <article class="room-card">
            <div class="room-card-top"><span class="room-icon" aria-hidden="true">⌂</span><span class="availability"><i></i> Verfügbar</span></div>
            <p class="room-building">Campus ${room.campus} · Gebäude ${room.building} · ${room.floor}</p>
            <h3>Raum ${room.id}</h3>
            <p class="room-description">${room.description}</p>
            <div class="room-meta"><span>♧ Bis zu ${room.capacity} Personen</span></div>
            <div class="tag-list">${room.equipment.map((item) => `<span class="tag">${item}</span>`).join("")}</div>
            <button class="button button-secondary choose-room" type="button" data-room-id="${room.id}">Raum auswählen <span aria-hidden="true">→</span></button>
          </article>
        `).join("")}
      </div>
    </section>
  `;

  results.querySelectorAll(".choose-room").forEach((button) => {
    button.addEventListener("click", () => {
      selectedRoomId = button.dataset.roomId;
      activeView = "confirm";
      render();
    });
  });
}

function renderConfirmation() {
  const room = rooms.find((item) => item.id === selectedRoomId);
  if (!room) {
    activeView = "search";
    renderSearch();
    return;
  }

  app.innerHTML = `
    <section class="intro compact-intro">
      <button class="back-link" type="button" data-action="back">← Zurück zu den Ergebnissen</button>
      <p class="eyebrow">Letzter Schritt</p>
      <h1>Buchung prüfen</h1>
      <p>Schau dir deine Auswahl noch einmal an, bevor du den Raum reservierst.</p>
    </section>
    <section class="confirmation-card">
      <div class="confirmation-room"><span class="room-icon" aria-hidden="true">⌂</span><div><p class="room-building">Campus ${room.campus} · Gebäude ${room.building} · ${room.floor}</p><h2>Raum ${room.id}</h2></div></div>
      <dl class="booking-details">
        <div><dt>Datum</dt><dd>${formatDate(searchCriteria.date)}</dd></div>
        <div><dt>Uhrzeit</dt><dd>${searchCriteria.start}–${searchCriteria.end}</dd></div>
        <div><dt>Plätze</dt><dd>Bis zu ${room.capacity} Personen</dd></div>
        <div><dt>Ausstattung</dt><dd>${room.equipment.join(", ")}</dd></div>
      </dl>
      <p class="helper-text">Diese Buchung ist nur im Prototyp sichtbar und nicht verbindlich.</p>
      <div id="confirmation-message"></div>
      <div class="button-row">
        <button class="button button-secondary" type="button" data-action="back">Zurück</button>
        <button class="button button-primary" type="button" data-action="confirm">Jetzt buchen <span aria-hidden="true">→</span></button>
      </div>
    </section>
  `;

  app.querySelector('[data-action="back"]').addEventListener("click", () => {
    activeView = "search";
    render();
    renderResults();
  });
  app.querySelector('[data-action="confirm"]').addEventListener("click", () => {
    if (!isAvailable(room.id, searchCriteria.date, searchCriteria.start, searchCriteria.end)) {
      app.querySelector("#confirmation-message").innerHTML = '<p class="notice notice-error">Dieser Raum wurde gerade für den gewählten Zeitraum belegt. Bitte wähle einen anderen Raum oder Zeitraum.</p>';
      return;
    }

    const nextNumber = 2401 + bookings.length;
    bookings.push({
      id: `B-${nextNumber}`,
      roomId: room.id,
      date: searchCriteria.date,
      start: searchCriteria.start,
      end: searchCriteria.end,
      status: "confirmed",
      owner: "Du"
    });
    updateBookingCount();
    activeView = "bookings";
    message = "Dein Raum ist gebucht. Du findest die Buchung hier in der Übersicht.";
    render();
  });
}

function renderBookings() {
  const myBookings = bookings
    .filter((booking) => booking.owner === "Du" && booking.status === "confirmed")
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));

  app.innerHTML = `
    <section class="intro">
      <p class="eyebrow">Deine Übersicht</p>
      <h1>Meine Buchungen</h1>
      <p>Hier findest du deine reservierten Lernräume.</p>
    </section>
    ${message ? `<p class="notice notice-success">${message}</p>` : ""}
    ${myBookings.length === 0 ? `
      <div class="empty-state"><span class="empty-icon" aria-hidden="true">▤</span><h2>Noch keine Buchungen</h2><p>Wenn du einen Raum reservierst, erscheint er hier.</p><button class="button button-primary" type="button" data-view="search">Freien Raum suchen</button></div>
    ` : `
      <section class="booking-list" aria-label="Deine aktiven Buchungen">
        ${myBookings.map((booking) => {
          const room = rooms.find((item) => item.id === booking.roomId);
          return `
            <article class="booking-card">
              <div class="booking-date"><strong>${new Intl.DateTimeFormat("de-DE", { day: "2-digit" }).format(new Date(`${booking.date}T12:00:00`))}</strong><span>${new Intl.DateTimeFormat("de-DE", { month: "short" }).format(new Date(`${booking.date}T12:00:00`))}</span></div>
              <div class="booking-info"><p class="room-building">Campus ${room.campus} · Gebäude ${room.building} · ${room.floor}</p><h2>Raum ${room.id}</h2><p>${formatDate(booking.date)} · ${booking.start}–${booking.end}</p><span class="booking-reference">Buchungsnummer ${booking.id}</span></div>
              <button class="button button-quiet cancel-booking" type="button" data-booking-id="${booking.id}">Stornieren</button>
            </article>
          `;
        }).join("")}
      </section>
    `}
  `;

  app.querySelectorAll(".cancel-booking").forEach((button) => {
    button.addEventListener("click", () => {
      const booking = bookings.find((item) => item.id === button.dataset.bookingId);
      if (booking) booking.status = "cancelled";
      updateBookingCount();
      message = "Die Buchung wurde storniert.";
      render();
    });
  });
  app.querySelector('[data-view="search"]')?.addEventListener("click", () => setView("search"));
}

function showMessage(text, type) {
  const results = document.querySelector("#results");
  if (results) {
    results.insertAdjacentHTML("afterbegin", `<p class="notice notice-${type}" role="alert">${text}</p>`);
  }
}

function render() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.view === (activeView === "confirm" ? "search" : activeView));
  });
  updateBookingCount();

  if (activeView === "search") renderSearch();
  if (activeView === "confirm") renderConfirmation();
  if (activeView === "bookings") renderBookings();
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

render();
