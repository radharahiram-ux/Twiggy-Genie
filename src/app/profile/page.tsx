"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CITIES, DIETS, KNOWN_ALLERGENS } from "@/lib/constants";

interface ProfileUser {
  id: string;
  email: string;
  name: string;
  diet: string;
  allergens: string[];
  city: string;
  addressLine: string;
  lat: number;
  lng: number;
  defaultBudget: number | null;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      })
      .catch(() => setError("Failed to load profile"))
      .finally(() => setLoading(false));
  }, [router]);

  function toggleAllergen(a: string) {
    if (!user) return;
    const next = user.allergens.includes(a)
      ? user.allergens.filter((x) => x !== a)
      : [...user.allergens, a];
    setUser({ ...user, allergens: next });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          diet: user.diet,
          allergens: user.allergens,
          city: user.city,
          addressLine: user.addressLine,
          lat: user.lat,
          lng: user.lng,
          defaultBudget: user.defaultBudget,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save profile");
        return;
      }
      setUser(data.user);
      setMessage("Profile saved.");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/session", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
        Loading profile...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Your Profile</h1>
          <p className="text-sm text-stone-600">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Log out
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Name
            </label>
            <input
              type="text"
              required
              value={user.name}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Diet
            </label>
            <select
              value={user.diet}
              onChange={(e) => setUser({ ...user, diet: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm capitalize focus:border-orange-500 focus:outline-none"
            >
              {DIETS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              City
            </label>
            <select
              value={user.city}
              onChange={(e) => setUser({ ...user, city: e.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Default Budget (₹)
            </label>
            <input
              type="number"
              min={50}
              value={user.defaultBudget ?? ""}
              onChange={(e) =>
                setUser({
                  ...user,
                  defaultBudget: e.target.value ? Number(e.target.value) : null,
                })
              }
              placeholder="Optional"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Delivery Address
          </label>
          <input
            type="text"
            required
            value={user.addressLine}
            onChange={(e) => setUser({ ...user, addressLine: e.target.value })}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-stone-500">
            Coordinates: {user.lat.toFixed(5)}, {user.lng.toFixed(5)}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Allergens
          </label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {KNOWN_ALLERGENS.map((a) => {
              const active = user.allergens.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAllergen(a)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    active
                      ? "border-orange-600 bg-orange-50 text-orange-700"
                      : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>

        {message && (
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
