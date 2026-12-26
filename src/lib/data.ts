import type { Allergen, DietType, Dish, McpToken, UserPreferences } from "./types";

export const DIET_OPTIONS: {
  id: DietType;
  label: string;
  short: string;
  description: string;
}[] = [
  {
    id: "jain",
    label: "Jain",
    short: "Jain",
    description: "Strict veg, no onion, garlic, or root vegetables.",
  },
  {
    id: "veg",
    label: "Vegetarian",
    short: "Veg",
    description: "Plant-based and dairy; no meat, fish, or eggs.",
  },
  {
    id: "eggetarian",
    label: "Eggetarian",
    short: "Egg",
    description: "Vegetarian dishes plus eggs; no meat or fish.",
  },
  {
    id: "non-veg",
    label: "Non-Veg",
    short: "Non-Veg",
    description: "All cuisines including poultry, meat, and seafood.",
  },
];

export const ALLERGEN_OPTIONS: { id: Allergen; label: string }[] = [
  { id: "peanuts", label: "Peanuts" },
  { id: "tree-nuts", label: "Tree Nuts" },
  { id: "dairy", label: "Dairy" },
  { id: "gluten", label: "Gluten" },
  { id: "shellfish", label: "Shellfish" },
  { id: "soy", label: "Soy" },
  { id: "sesame", label: "Sesame" },
  { id: "eggs", label: "Eggs" },
];

export const CITIES = [
  "Bengaluru",
  "Mumbai",
  "New Delhi",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Ahmedabad",
];

export const DEFAULT_USER: UserPreferences = {
  name: "Aarav Mehta",
  email: "aarav.mehta@example.in",
  diet: "veg",
  allergens: ["peanuts", "shellfish"],
  city: "Bengaluru",
  budget: 900,
};

export const SAMPLE_DISHES: Dish[] = [
  {
    id: "d-paneer-tikka",
    name: "Saffron Malai Paneer Bowl",
    restaurant: "Amber Kitchen",
    restaurantOpen: true,
    price: 380,
    diet: "veg",
    allergens: ["dairy"],
    rating: 4.8,
    etaMins: 26,
    spice: "Mild",
    description: "Charred cottage cheese cubes simmered in saffron-cardamom gravy over fragrant jeera rice.",
    accentFrom: "#FF9F1C",
    accentTo: "#7A2D7F",
    emoji: "🍛",
    calories: 540,
  },
  {
    id: "d-jain-thali",
    name: "Royal Jain Dal & Phulka Box",
    restaurant: "Sattvic Hearth",
    restaurantOpen: true,
    price: 340,
    diet: "jain",
    allergens: ["dairy", "gluten"],
    rating: 4.9,
    etaMins: 24,
    spice: "Mild",
    description: "No-onion, no-garlic yellow moong dal, raw banana sabzi, cucumber raita, and 3 soft phulkas.",
    accentFrom: "#FFB703",
    accentTo: "#3B1650",
    emoji: "🥗",
    calories: 480,
    jainFriendlyNote: "Verified zero onion/garlic/root veg",
  },
  {
    id: "d-peanut-padthai",
    name: "Crushed Peanut Pad Thai",
    restaurant: "Wok & Plum",
    restaurantOpen: true,
    price: 420,
    diet: "veg",
    allergens: ["peanuts", "soy", "sesame"],
    rating: 4.6,
    etaMins: 32,
    spice: "Medium",
    description: "Tamarind rice noodles tossed with tofu, bean sprouts, and roasted crushed peanuts.",
    accentFrom: "#C84B31",
    accentTo: "#3B1650",
    emoji: "🍜",
    calories: 610,
  },
  {
    id: "d-prawn-curry",
    name: "Coastal Malabar Prawn Curry",
    restaurant: "Spice Lantern",
    restaurantOpen: true,
    price: 620,
    diet: "non-veg",
    allergens: ["shellfish"],
    rating: 4.7,
    etaMins: 35,
    spice: "Spicy",
    description: "Wild tiger prawns slow-cooked in coconut milk, curry leaves, and roasted kokum.",
    accentFrom: "#E07A5F",
    accentTo: "#240C33",
    emoji: "🦐",
    calories: 590,
  },
  {
    id: "d-masala-dosa",
    name: "Crispy Ghee Roast Masala Dosa",
    restaurant: "Tiffin Studio",
    restaurantOpen: true,
    price: 240,
    diet: "veg",
    allergens: ["dairy"],
    rating: 4.8,
    etaMins: 19,
    spice: "Medium",
    description: "Golden fermented rice crepe with spiced potato palya, coconut chutney, and drumstick sambar.",
    accentFrom: "#FF9F1C",
    accentTo: "#5A2B78",
    emoji: "🥞",
    calories: 410,
  },
  {
    id: "d-grand-feast",
    name: "Grand Celebration Family Platter",
    restaurant: "Dawat-e-Khas",
    restaurantOpen: true,
    price: 2150,
    diet: "veg",
    allergens: ["dairy", "gluten"],
    rating: 4.9,
    etaMins: 42,
    spice: "Medium",
    description: "Serves 4–5: Dum subz biryani, paneer lababdar, dal bukhara, assorted naans, and kesar phirni.",
    accentFrom: "#FFB703",
    accentTo: "#240C33",
    emoji: "🍱",
    calories: 2480,
  },
  {
    id: "d-egg-bhurji",
    name: "Smoked Masala Egg Bhurji Pav",
    restaurant: "Bombay Brass",
    restaurantOpen: false,
    price: 290,
    diet: "eggetarian",
    allergens: ["eggs", "gluten", "dairy"],
    rating: 4.5,
    etaMins: 28,
    spice: "Spicy",
    description: "Soft-scrambled farm eggs with green chillies, buttered toasted pav, and mint chutney.",
    accentFrom: "#D97706",
    accentTo: "#3B1650",
    emoji: "🍳",
    calories: 495,
  },
  {
    id: "d-jain-khichdi",
    name: "Kesar Moong Jain Khichdi",
    restaurant: "Sattvic Hearth",
    restaurantOpen: true,
    price: 310,
    diet: "jain",
    allergens: ["dairy"],
    rating: 4.7,
    etaMins: 22,
    spice: "Mild",
    description: "Comforting ghee-tempered khichdi with roasted papad and cumin-spiced buttermilk.",
    accentFrom: "#F59E0B",
    accentTo: "#4C1D66",
    emoji: "🍲",
    calories: 430,
    jainFriendlyNote: "Verified zero onion/garlic/root veg",
  },
];

export const INITIAL_MCP_TOKENS: McpToken[] = [
  {
    id: "tok-1",
    label: "Claude Desktop · Home",
    prefix: "tg_live_8a9f••••3c21",
    scope: "cart:write",
    createdAt: "12 Dec 2026",
    expiresAt: "12 Mar 2027",
    lastUsed: "2 hours ago",
  },
  {
    id: "tok-2",
    label: "Menu Watchdog Script",
    prefix: "tg_live_1d4e••••9b04",
    scope: "read:menu",
    createdAt: "02 Nov 2026",
    expiresAt: "02 Feb 2027",
    lastUsed: "Yesterday",
  },
];

export const DIET_RANK: Record<DietType, number> = {
  jain: 0,
  veg: 1,
  eggetarian: 2,
  "non-veg": 3,
};

/**
 * Mirrors the server-enforced safety guardrail check.
 * Returns null if safe, or a structured human-readable block reason.
 */
export function checkDishSafety(
  dish: Dish,
  user: Pick<UserPreferences, "diet" | "allergens">
): { type: "allergen" | "diet"; label: string; reason: string; matched: string[] } | null {
  const matchedAllergens = dish.allergens.filter((a) => user.allergens.includes(a));
  if (matchedAllergens.length > 0) {
    const names = matchedAllergens.map((a) =>
      ALLERGEN_OPTIONS.find((opt) => opt.id === a)?.label ?? a
    );
    return {
      type: "allergen",
      label: `Blocked: ${names.join(", ")}`,
      reason: `Contains ${names.join(" & ").toLowerCase()}, which is on your server-enforced allergen blocklist.`,
      matched: names,
    };
  }

  if (DIET_RANK[dish.diet] > DIET_RANK[user.diet]) {
    const userDietLabel = DIET_OPTIONS.find((d) => d.id === user.diet)?.label ?? user.diet;
    const dishDietLabel = DIET_OPTIONS.find((d) => d.id === dish.diet)?.label ?? dish.diet;
    return {
      type: "diet",
      label: `Blocked: ${dishDietLabel}`,
      reason: `Marked ${dishDietLabel}, which conflicts with your ${userDietLabel} diet guardrail.`,
      matched: [dishDietLabel],
    };
  }

  return null;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const ORDER_TIMELINE_STEPS = [
  {
    id: "placed",
    title: "Order confirmed",
    desc: "Explicitly tapped & verified by server guardrails",
    etaLeft: 26,
  },
  {
    id: "preparing",
    title: "Kitchen preparing",
    desc: "Allergen note pinned on kitchen display ticket",
    etaLeft: 20,
  },
  {
    id: "picked",
    title: "Picked up",
    desc: "Sealed tamper-proof bag handed to rider Arjun",
    etaLeft: 13,
  },
  {
    id: "arriving",
    title: "Arriving nearby",
    desc: "Turning onto 100 Feet Road, Indiranagar",
    etaLeft: 4,
  },
  {
    id: "delivered",
    title: "Delivered safely",
    desc: "Enjoy your meal — zero guardrail violations!",
    etaLeft: 0,
  },
];
