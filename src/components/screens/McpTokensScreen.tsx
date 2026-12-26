"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  Plus,
  Trash2,
} from "lucide-react";
import type { McpToken } from "@/lib/types";
import { INITIAL_MCP_TOKENS } from "@/lib/data";

function generateFakeSecret(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let body = "";
  for (let i = 0; i < 28; i++) {
    body += chars[Math.floor(Math.random() * chars.length)];
  }
  return `tg_live_${body}`;
}

export function McpTokensScreen() {
  const [tokens, setTokens] = useState<McpToken[]>(INITIAL_MCP_TOKENS);
  const [label, setLabel] = useState("");
  const [scope, setScope] = useState<McpToken["scope"]>("cart:write");
  const [oneTimeSecret, setOneTimeSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const secret = generateFakeSecret();
    const newTok: McpToken = {
      id: `tok-${Date.now()}`,
      label: label.trim() || "Personal AI Client",
      prefix: `${secret.slice(0, 12)}••••${secret.slice(-4)}`,
      scope,
      createdAt: "Today",
      expiresAt: "26 Mar 2027",
      lastUsed: "Never",
    };
    setTokens((prev) => [newTok, ...prev]);
    setOneTimeSecret(secret);
    setCopied(false);
    setLabel("");
  };

  const handleCopy = async () => {
    if (!oneTimeSecret) return;
    try {
      await navigator.clipboard.writeText(oneTimeSecret);
    } catch {
      // Fallback ignored in sandbox
    }
    setCopied(true);
  };

  const handleRevoke = (id: string) => {
    setTokens((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="glass-layer-2 rounded-[28px] p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-plum)] text-[#FF9F1C]">
            <KeyRound className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
              MCP Tokens
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Connect external AI clients to Twiggy Genie using scoped,
              revocable tokens. Guardrails remain strictly server-enforced and
              tokens can never bypass explicit tap-to-order confirmation.
            </p>
          </div>
        </div>
      </div>

      {/* Copy-once secret reveal modal/banner (FLAT & STILL) */}
      {oneTimeSecret && (
        <div
          role="alert"
          className="surface-flat rounded-3xl border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-6"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-warn)]" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-extrabold text-[var(--status-warn)]">
                Copy this token now — it will never be shown again
              </h2>
              <p className="mt-1 text-xs text-[var(--text-primary)]">
                For security, we only store a cryptographic hash. Once you close
                this notice, the secret cannot be retrieved.
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="flex-1 overflow-x-auto rounded-xl border border-[var(--status-warn-border)] bg-white px-3.5 py-3 font-mono text-xs font-bold text-[#240C33] dark:bg-[#1E1526] dark:text-[#FFF6E9]">
                  {oneTimeSecret}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-flat-confirm shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy once
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setOneTimeSecret(null)}
                className="mt-4 text-xs font-bold text-[var(--status-warn)] underline min-h-[40px]"
              >
                I have saved this token — dismiss forever
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create token form */}
      <form
        onSubmit={handleCreate}
        className="glass-layer-1 rounded-[28px] p-6 space-y-4"
      >
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          Create a new token
        </h2>
        <div className="grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label
              htmlFor="tok-label"
              className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]"
            >
              Token label
            </label>
            <input
              id="tok-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Claude Desktop · Work"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] px-4 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="tok-scope"
              className="mb-1.5 block text-xs font-bold text-[var(--text-primary)]"
            >
              Scope
            </label>
            <select
              id="tok-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as McpToken["scope"])}
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-flat)] px-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              <option value="read:menu">read:menu</option>
              <option value="cart:write">cart:write</option>
              <option value="full:sandbox">full:sandbox</option>
            </select>
          </div>
          <div className="flex items-end sm:col-span-3">
            <button type="submit" className="btn-primary w-full min-h-[46px] text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create token
            </button>
          </div>
        </div>
      </form>

      {/* Active tokens table */}
      <section className="glass-layer-1 rounded-[28px] p-6">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          Active tokens ({tokens.length})
        </h2>
        <div className="mt-4 space-y-3">
          {tokens.map((tok) => (
            <div
              key={tok.id}
              className="surface-flat flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-[var(--text-primary)]">
                    {tok.label}
                  </p>
                  <span className="rounded-full bg-[var(--status-info-bg)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--status-info)]">
                    {tok.scope}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                  {tok.prefix} · Created {tok.createdAt} · Expires {tok.expiresAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRevoke(tok.id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3.5 text-xs font-bold text-[var(--status-danger)] hover:brightness-95"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Revoke
              </button>
            </div>
          ))}
          {tokens.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              No active tokens. Create one above to connect an MCP client.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
