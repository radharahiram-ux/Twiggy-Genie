import { DELIVERY_SPEED_KMH, PICKUP_BUFFER_MINUTES } from "@/lib/constants";

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Travel time in minutes assuming 25 km/h average urban delivery speed
 * plus a 5-minute rider pickup/handoff buffer.
 */
export function estimateTravelMinutes(distanceKm: number): number {
  return Math.ceil((distanceKm / DELIVERY_SPEED_KMH) * 60 + PICKUP_BUFFER_MINUTES);
}

export function estimateEtaMinutes(
  prepMinutes: number,
  userLat: number,
  userLng: number,
  restLat: number,
  restLng: number
): { etaMinutes: number; distanceKm: number; travelMinutes: number } {
  const distanceKm = haversineKm(userLat, userLng, restLat, restLng);
  const travelMinutes = estimateTravelMinutes(distanceKm);
  return {
    etaMinutes: prepMinutes + travelMinutes,
    distanceKm: Number(distanceKm.toFixed(2)),
    travelMinutes,
  };
}

function getMinutesInIST(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function parseHHMM(hhmm: string): number | null {
  const match = hhmm.trim().match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/**
 * Checks whether a restaurant is open right now in IST (Asia/Kolkata).
 * Both `isOpen === true` and `openHours` window (including overnight e.g. 18:00-02:00)
 * must be satisfied.
 */
export function isRestaurantOpenInIST(
  isOpenFlag: boolean,
  openHours: string,
  now: Date = new Date()
): boolean {
  if (!isOpenFlag) return false;
  const parts = openHours.split("-");
  if (parts.length !== 2) return false;
  const start = parseHHMM(parts[0]);
  const end = parseHHMM(parts[1]);
  if (start === null || end === null) return false;

  const current = getMinutesInIST(now);
  if (start <= end) {
    return current >= start && current < end;
  }
  // Overnight window (e.g., 18:00-02:00)
  return current >= start || current < end;
}

export type OrderStatus =
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export function deriveOrderStatus(
  placedAt: Date,
  etaMinutes: number,
  statusOverride: string | null,
  now: Date = new Date(),
  speedMultiplier = Number(process.env.ORDER_SPEED_MULTIPLIER ?? 1) || 1
): OrderStatus {
  if (statusOverride === "CANCELLED") return "CANCELLED";

  const elapsedMinutes =
    ((now.getTime() - placedAt.getTime()) / 60_000) *
    Math.max(1, speedMultiplier);

  if (elapsedMinutes < Math.max(1, etaMinutes * 0.1)) return "PLACED";
  if (elapsedMinutes < etaMinutes * 0.25) return "ACCEPTED";
  if (elapsedMinutes < etaMinutes * 0.65) return "PREPARING";
  if (elapsedMinutes < etaMinutes) return "OUT_FOR_DELIVERY";
  return "DELIVERED";
}
