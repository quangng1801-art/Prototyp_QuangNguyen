function localDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const rooms = [
  { id: "A-101", campus: "Treskowallee", building: "A", floor: "1. OG", capacity: 20, equipment: ["Steckdosen", "Whiteboard"], description: "Ruhiger Raum für konzentriertes Lernen." },
  { id: "A-204", campus: "Wilhelminenhof", building: "A", floor: "2. OG", capacity: 40, equipment: ["Steckdosen", "Whiteboard", "Bildschirm"], description: "Gruppenraum mit Bildschirm." },
  { id: "B-112", campus: "Treskowallee", building: "B", floor: "1. OG", capacity: 40, equipment: ["Steckdosen", "Whiteboard"], description: "Viel Platz für gemeinsames Lernen." },
  { id: "C-305", campus: "Wilhelminenhof", building: "C", floor: "3. OG", capacity: 20, equipment: ["Steckdosen"], description: "Kompakter Raum zum Lesen und Arbeiten." },
  { id: "B-208", campus: "Treskowallee", building: "B", floor: "2. OG", capacity: 60, equipment: ["Steckdosen", "Whiteboard", "Bildschirm"], description: "Großer Raum für Lerngruppen." },
  { id: "G-110", campus: "Wilhelminenhof", building: "G", floor: "1. OG", capacity: 60, equipment: ["Steckdosen", "Whiteboard"], description: "Großzügiger Lernraum für Gruppen." }
];

const campusBuildings = {
  Treskowallee: ["A", "B", "C", "D", "E", "F"],
  Wilhelminenhof: ["A", "B", "C", "D", "E", "F", "G", "H"]
};

const bookings = [
  { id: "B-2401", roomId: "A-101", date: localDateOffset(1), start: "10:00", end: "12:00", status: "confirmed", owner: "Beispielbuchung" },
  { id: "B-2402", roomId: "B-112", date: localDateOffset(1), start: "13:00", end: "15:00", status: "confirmed", owner: "Beispielbuchung" }
];
