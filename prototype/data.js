function localDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const rooms = [
  { id: "A-101", building: "Gebäude A", floor: "1. OG", capacity: 20, equipment: ["Steckdosen", "Whiteboard"], description: "Ruhiger Raum für konzentriertes Lernen." },
  { id: "A-204", building: "Gebäude A", floor: "2. OG", capacity: 40, equipment: ["Steckdosen", "Whiteboard", "Bildschirm"], description: "Gruppenraum mit Bildschirm." },
  { id: "B-112", building: "Gebäude B", floor: "1. OG", capacity: 40, equipment: ["Steckdosen", "Whiteboard"], description: "Viel Platz für gemeinsames Lernen." },
  { id: "C-305", building: "Gebäude C", floor: "3. OG", capacity: 20, equipment: ["Steckdosen"], description: "Kompakter Raum zum Lesen und Arbeiten." },
  { id: "B-208", building: "Gebäude B", floor: "2. OG", capacity: 60, equipment: ["Steckdosen", "Whiteboard", "Bildschirm"], description: "Großer Raum für Lerngruppen." },
  { id: "G-110", building: "Gebäude G", floor: "1. OG", capacity: 60, equipment: ["Steckdosen", "Whiteboard"], description: "Großzügiger Lernraum für Gruppen." }
];

const bookings = [
  { id: "B-2401", roomId: "A-101", date: localDateOffset(1), start: "10:00", end: "12:00", status: "confirmed", owner: "Beispielbuchung" },
  { id: "B-2402", roomId: "B-112", date: localDateOffset(1), start: "13:00", end: "15:00", status: "confirmed", owner: "Beispielbuchung" }
];
