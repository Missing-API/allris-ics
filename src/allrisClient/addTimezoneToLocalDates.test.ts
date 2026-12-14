import { addTimezoneToLocalDates } from "./addTimezoneToLocalDates";
import { mapIncomingEventToIcsEvent } from "./mapIncomingEventToIcsEvent";
const ics = require("ics");
const ical = require("node-ical");

describe("addTimezoneToLocalDates", () => {
  test("keeps UTC values free of a TZID", () => {
    const input = "DTSTART:20261214T160000Z\r\nDTEND:20261214T210000Z\r\n";
    expect(addTimezoneToLocalDates(input)).toBe(input);
  });

  test("adds the TZID to local values", () => {
    expect(
      addTimezoneToLocalDates(
        "DTSTART:20261214T170000\r\nDTEND:20261214T220000\r\n"
      )
    ).toBe(
      "DTSTART;TZID=Europe/Berlin:20261214T170000\r\nDTEND;TZID=Europe/Berlin:20261214T220000\r\n"
    );
  });

  test("keeps all-day values untouched", () => {
    const input = "DTSTART;VALUE=DATE:20261214\r\n";
    expect(addTimezoneToLocalDates(input)).toBe(input);
  });

  // Berlin wall time in the source feed -> expected UTC value in our feed
  test.each([
    ["winter", "20261214T170000", "20261214T160000Z"],
    ["summer", "20270928T080000", "20270928T060000Z"],
  ])("keeps the meeting time of an ICS feed in %s", (_season, local, utc) => {
    const source = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      "UID:test-1",
      "SUMMARY:Sitzung",
      `DTSTART;TZID=Europe/Berlin:${local}`,
      `DTEND;TZID=Europe/Berlin:${local}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const event: any = Object.values(ical.sync.parseICS(source)).find(
      (entry: any) => entry.type === "VEVENT"
    );
    const { error, value } = ics.createEvents([
      {
        ...mapIncomingEventToIcsEvent(event),
        location: "Rathaus",
        description: "",
        url: "https://example.org/",
        organizer: { name: "Amt", email: "info@example.org" },
      },
    ]);

    expect(error).toBeFalsy();
    expect(addTimezoneToLocalDates(value)).toContain(`\r\nDTSTART:${utc}\r\n`);
  });
});
