import axios from "axios";
import http from "node:http";
import https from "node:https";
import ical from "node-ical";
import { USER_AGENT } from "../clients/requestIdentity";
import { trimHtml } from "./cleanHtml";
import { getUrlFromText } from "./getUrlFromText";

// Shared axios instance with keep-alive for connection reuse
const axiosClient = axios.create({
  httpAgent: new http.Agent({ keepAlive: true }),
  httpsAgent: new https.Agent({ keepAlive: true }),
});

export interface ICal {
  calendar: any;
  events: object[];
}

export const getEventsFromIcsUrl = async (icsUrl: string): Promise<ICal> => {
  // query ics feed
  try {
    const { data } = await axiosClient.get<any>(icsUrl, {
      headers: { "User-Agent": USER_AGENT },
    });

    const icsEvents = ical.sync.parseICS(data);

    let calendarInfo: object = {};
    let eventsArray: object[] = [];
    const onlyEvents = Object.values(icsEvents).map((event: any) => {
      if (event.type === "VEVENT") {
        const eventDesc: string =
          typeof event.description === "object"
            ? event.description?.val
            : (event.description as string);

        const eventSummary: string =
          typeof event.summary === "object"
            ? trimHtml(event.summary?.val)
            : trimHtml(event.summary as string);

        const eventLocation: string =
          typeof event.location === "object"
            ? event.location?.val
            : (event.location as string);

        const eventWithUrl: object = {
          ...event,
          summary: eventSummary,
          description: eventDesc,
          location: eventLocation,
          url: getUrlFromText(eventDesc) || undefined,
        };

        if (eventSummary !== "Kalender" && eventSummary !== "Sitzungskalender")
          eventsArray.push(eventWithUrl);
      } else if (event.type === "VCALENDAR") {
        calendarInfo = event;
      }
    });

    const iCal: ICal = {
      calendar: calendarInfo,
      events: eventsArray,
    };

    if (eventsArray.length === 0) {
      console.warn(`No events found in ICS feed: ${icsUrl}`);
    }

    return iCal;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("error message: ", error.message);
      return Promise.reject(error);
    } else {
      console.error("unexpected error: ", error);
      return Promise.reject(error);
    }
  }
};
