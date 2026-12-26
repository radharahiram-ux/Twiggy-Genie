import { z } from "zod";

export const DIETS = ["jain", "veg", "eggetarian", "nonveg"] as const;
export type Diet = (typeof DIETS)[number];
export const DietSchema = z.enum(DIETS);

export const VEG_TYPES = ["veg", "egg", "nonveg"] as const;
export type VegType = (typeof VEG_TYPES)[number];

export const CITIES = [
  "Bengaluru",
  "Chennai",
  "Delhi",
  "Hyderabad",
  "Mumbai",
  "Pune",
] as const;
export type City = (typeof CITIES)[number];
export const CitySchema = z.enum(CITIES);

export const KNOWN_ALLERGENS = [
  "dairy",
  "egg",
  "gluten",
  "peanut",
  "shellfish",
  "soy",
  "tree_nut",
] as const;

export const CITY_DEFAULTS: Record<
  City,
  { addressLine: string; lat: number; lng: number }
> = {
  Bengaluru: {
    addressLine: "Indiranagar 100ft Rd, Bengaluru",
    lat: 12.96801,
    lng: 77.5871,
  },
  Mumbai: {
    addressLine: "Bandra West, Mumbai",
    lat: 19.05897,
    lng: 72.87822,
  },
  Delhi: {
    addressLine: "Connaught Place, New Delhi",
    lat: 28.62248,
    lng: 77.21457,
  },
  Hyderabad: {
    addressLine: "Jubilee Hills, Hyderabad",
    lat: 17.38923,
    lng: 78.48036,
  },
  Pune: {
    addressLine: "Koregaon Park, Pune",
    lat: 18.51159,
    lng: 73.87447,
  },
  Chennai: {
    addressLine: "T. Nagar, Chennai",
    lat: 13.06893,
    lng: 80.27467,
  },
};

export const HIGH_VALUE_THRESHOLD_INR = 2000;
export const CONFIRMATION_TTL_MINUTES = 10;
export const DELIVERY_SPEED_KMH = 25;
export const PICKUP_BUFFER_MINUTES = 5;
