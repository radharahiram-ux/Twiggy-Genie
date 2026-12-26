export type DietType = "jain" | "veg" | "eggetarian" | "non-veg";

export type Allergen =
  | "peanuts"
  | "tree-nuts"
  | "dairy"
  | "gluten"
  | "shellfish"
  | "soy"
  | "sesame"
  | "eggs";

export type GenieState = "idle" | "thinking" | "success" | "warning";

export type AppScreen =
  | "auth"
  | "onboarding"
  | "chat"
  | "confirmation"
  | "tracking"
  | "profile"
  | "mcp";

export interface UserPreferences {
  name: string;
  email: string;
  diet: DietType;
  allergens: Allergen[];
  city: string;
  budget: number; // in ₹
}

export interface Dish {
  id: string;
  name: string;
  restaurant: string;
  restaurantOpen: boolean;
  price: number; // in ₹
  diet: DietType;
  allergens: Allergen[];
  rating: number;
  etaMins: number;
  spice: "Mild" | "Medium" | "Spicy";
  description: string;
  accentFrom: string;
  accentTo: string;
  emoji: string;
  calories: number;
  jainFriendlyNote?: string;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface ToolTraceStep {
  id: string;
  tool: string;
  status: "pass" | "blocked" | "warn";
  durationMs: number;
  summary: string;
  detail: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "genie";
  text: string;
  genieState?: GenieState;
  dishes?: Dish[];
  toolTrace?: ToolTraceStep[];
  quickReplies?: string[];
  stateCard?:
    | "none"
    | "network-error"
    | "restaurant-closed"
    | "no-results"
    | "over-budget";
  timestamp: string;
}

export interface McpToken {
  id: string;
  label: string;
  prefix: string;
  scope: "read:menu" | "cart:write" | "full:sandbox";
  createdAt: string;
  expiresAt: string;
  lastUsed: string;
}

export interface OrderRecord {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  gst: number;
  total: number;
  etaMins: number;
  address: string;
  statusStep: number; // 0..4
  placedAt: string;
}
