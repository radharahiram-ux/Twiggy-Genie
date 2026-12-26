import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export default async function HomePage() {
  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    // DB may not be connected yet
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
          Phase 1 Ready — Auth, Profile, Tokens & Dataset
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Order food safely via Genie Chat or any MCP Client
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Every allergen, diet, budget, open-hours, and confirmation guardrail
          is enforced in server code.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {user ? (
            <>
              <Link
                href="/chat"
                className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
              >
                Open Genie Chat
              </Link>
              <Link
                href="/profile"
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                Manage Profile
              </Link>
              <Link
                href="/tokens"
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                MCP Bearer Tokens
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
            >
              Get Started — Log in or Sign up
            </Link>
          )}
        </div>
      </section>

      {user && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
            Active Profile
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-stone-50 p-3">
              <div className="text-xs text-stone-500">City & Address</div>
              <div className="mt-0.5 text-sm font-medium text-stone-900">
                {user.city}
              </div>
              <div className="text-xs text-stone-600">{user.addressLine}</div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3">
              <div className="text-xs text-stone-500">Diet</div>
              <div className="mt-0.5 text-sm font-medium capitalize text-stone-900">
                {user.diet}
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3">
              <div className="text-xs text-stone-500">Allergens</div>
              <div className="mt-0.5 text-sm font-medium text-stone-900">
                {user.allergens.length > 0 ? user.allergens.join(", ") : "None"}
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3">
              <div className="text-xs text-stone-500">Default Budget</div>
              <div className="mt-0.5 text-sm font-medium text-stone-900">
                {user.defaultBudget ? `₹${user.defaultBudget}` : "No limit set"}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
