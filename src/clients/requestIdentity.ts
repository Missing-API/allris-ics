import { AxiosError } from "axios";

/**
 * Honest identification for every request we send to a council information
 * system: who we are, what we do and where to find us.
 *
 * Do not replace this with a browser user agent. Operators must be able to
 * recognise, contact, allow or block us.
 */
export const USER_AGENT =
  "SchafeVormFenster-Sitzungskalender/1.0 (+https://schafe-vorm-fenster.de)";

/**
 * True if the operator's Cloudflare protection answered with a challenge.
 * We respect that and do not try to pass it.
 */
export const isBlockedByChallenge = (error: unknown): boolean =>
  (error as AxiosError | undefined)?.response?.headers?.["cf-mitigated"] ===
  "challenge";
