/**
 * Adds TZID=Europe/Berlin to DTSTART and DTEND values given in local time.
 *
 * UTC values (trailing "Z") stay untouched: RFC 5545 forbids combining TZID
 * with a UTC value, and Google Calendar then ignores the "Z" and reads the UTC
 * hour as Berlin time (1 hour too early in winter, 2 hours in summer).
 */
export const addTimezoneToLocalDates = (icsString: string): string =>
  icsString.replace(
    /^(DTSTART|DTEND):(\d{8}T\d{6})$/gm,
    "$1;TZID=Europe/Berlin:$2"
  );
