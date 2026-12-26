"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface TokenRecord {
  id: string;
  name: string;
  tokenPrefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export default function TokensPage() {
  const router = useRouter();
  const [tokens, setTokens] = useState<TokenRecord[]>([]);
  const [name, setName] = useState("Claude Desktop / Cursor");
  const [newToken, setNewToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadTokens() {
    const res = await fetch("/api/tokens");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setTokens(data.tokens ?? []);
  }

  useEffect(() => {
    loadTokens()
      .catch(() => setError("Failed to load tokens"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setNewToken(null);
    try {
      const res = await fetch("/api/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create token");
        return;
      }
      setNewToken(data.token);
      await loadTokens();
    } catch {
      setError("Network error.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    setError(null);
    const res = await fetch(`/api/tokens/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Failed to revoke token");
      return;
    }
    await loadTokens();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">MCP Bearer Tokens</h1>
        <p className="text-sm text-stone-600">
          Tokens are stored as SHA-256 hashes. Use one as{" "}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">
            Authorization: Bearer &lt;token&gt;
          </code>{" "}
          when connecting an MCP client to{" "}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">
            /mcp
          </code>
          .
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="flex flex-wrap gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Token label"
          className="min-w-[200px] flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {creating ? "Creating..." : "Create Token"}
        </button>
      </form>

      {newToken && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="text-sm font-semibold text-amber-900">
            Copy your new token now — it will not be shown again:
          </div>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-white p-3 font-mono text-xs text-stone-900">
            {newToken}
          </pre>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-5 py-3 text-sm font-semibold text-stone-800">
          Your Tokens
        </div>
        {loading ? (
          <div className="p-5 text-sm text-stone-500">Loading tokens...</div>
        ) : tokens.length === 0 ? (
          <div className="p-5 text-sm text-stone-500">
            No MCP tokens yet. Create one above.
          </div>
        ) : (
          <ul className="divide-y divide-stone-200">
            {tokens.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-stone-900">
                      {t.name}
                    </span>
                    <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-600">
                      {t.tokenPrefix}...
                    </code>
                    {t.revokedAt && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                        Revoked
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500">
                    Created {new Date(t.createdAt).toLocaleString()}
                    {t.lastUsedAt
                      ? ` · Last used ${new Date(t.lastUsedAt).toLocaleString()}`
                      : ""}
                  </div>
                </div>
                {!t.revokedAt && (
                  <button
                    type="button"
                    onClick={() => handleRevoke(t.id)}
                    className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
