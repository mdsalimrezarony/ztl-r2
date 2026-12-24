export interface DayEvent { id: string; at: number; text: string }
const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
const day = (n: number) => new Date(n).toISOString().slice(0, 10).replace(/-/g, "");
/** iCalendar lines may hold 75 bytes at most; longer ones continue after a line break and a space. */
function fold(line: string): string {
  const enc = new TextEncoder(); let out = "", size = 0;
  for (const ch of line) { const n = enc.encode(ch).length; if (size + n > 74) { out += "\r\n "; size = 1; } out += ch; size += n; }
  return out;
}
/** All-day events with a reminder one week before, for any phone calendar. */
export function ics(events: DayEvent[], now: number): string {
  const stamp = new Date(now).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Onward demo//EN", ...events.flatMap((e) => ["BEGIN:VEVENT", `UID:${e.id}@onward.example`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(e.at)}`, `DTEND;VALUE=DATE:${day(e.at + 86400000)}`, `SUMMARY:${esc(e.text)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.text)}`, "TRIGGER:-P7D", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", ""].map(fold).join("\r\n");
}
