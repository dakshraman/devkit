"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { TOOLS, CATEGORIES } from "@/data/tools";
import { useSettings } from "@/context/settings-context";
import { useCommandPalette } from "@/context/command-palette-context";
import { Button } from "@/components/ui/button";
import { ToolIcon } from "@/components/ui/tool-icon";
import { cn } from "@/lib/utils";
import type { ToolCategory } from "@/types";

export function LandingPage() {
  const { theme, toggleTheme } = useSettings();
  const { open: openPalette } = useCommandPalette();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-background text-foreground antialiased selection:bg-foreground/15">
      {/* Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md transition-opacity duration-150 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="DevKit home"
            >
              <span className="flex size-7 items-center justify-center rounded-md border border-border bg-card text-xs font-medium text-foreground">
                DK
              </span>
              <span className="text-sm font-medium tracking-tight text-foreground">DevKit</span>
            </Link>

            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
            >
              <a
                href="#standards"
                className="rounded px-1 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Standards
              </a>
              <a
                href="#architecture"
                className="rounded px-1 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Architecture
              </a>
              <a
                href="#comparison"
                className="rounded px-1 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Comparison
              </a>
              <a
                href="#catalog"
                className="rounded px-1 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Catalog
              </a>
              <a
                href="#faq"
                className="rounded px-1 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                FAQ
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openPalette()}
              className="hidden h-8 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-2.5 text-xs text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] sm:flex"
              aria-label="Search tools with command palette"
            >
              <Icon icon="lucide:search" className="size-3.5" aria-hidden="true" />
              <span>Search</span>
              <kbd className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex size-8 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <Icon
                icon={theme === "dark" ? "lucide:sun" : "lucide:moon"}
                className="size-4"
                aria-hidden="true"
              />
            </button>

            <Link
              href="/tools"
              className="hidden px-2.5 py-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md sm:inline-flex"
            >
              All tools
            </Link>

            <Link href="/dashboard">
              <Button size="sm" className="h-8 gap-1.5 px-3 text-xs font-medium active:scale-[0.98]">
                <span>Dashboard</span>
                <Icon icon="lucide:arrow-right" className="size-3.5" aria-hidden="true" />
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Icon
                icon={mobileMenuOpen ? "lucide:x" : "lucide:menu"}
                className="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-b border-border bg-background px-4 py-3 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1 text-sm">
              <a
                href="#standards"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Standards
              </a>
              <a
                href="#architecture"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Architecture
              </a>
              <a
                href="#comparison"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Comparison
              </a>
              <a
                href="#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Catalog
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                FAQ
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link href="/tools" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full justify-center text-xs">
                    Browse {TOOLS.length} tools
                  </Button>
                </Link>
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button size="sm" className="w-full justify-center text-xs">
                    Open dashboard
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="w-full">
        {/* Hero: Asymmetric Split */}
        <section className="border-b border-border py-12 sm:py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
              <div className="space-y-6">
                <h1 className="text-4xl font-medium tracking-tight text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                  Developer utilities that stay in your browser
                </h1>

                <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {TOOLS.length} formatters, cryptographic inspectors, AST parsers, and PDF tools running in local browser memory with zero network egress.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link href="/dashboard">
                    <Button size="lg" className="h-11 gap-2 px-5 text-sm font-medium active:scale-[0.98]">
                      <span>Open workbench</span>
                      <Icon icon="lucide:arrow-right" className="size-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <a href="#catalog">
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-11 gap-2 px-5 text-sm font-medium active:scale-[0.98]"
                    >
                      <span>Browse {TOOLS.length} tools</span>
                    </Button>
                  </a>
                </div>

                <dl className="grid grid-cols-3 gap-6 border-t border-border pt-6 max-w-md">
                  <div>
                    <dt className="text-xs text-muted-foreground">Network egress</dt>
                    <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                      0 B
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Local latency</dt>
                    <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                      &lt; 1 ms
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Offline mode</dt>
                    <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                      100%
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <WorkbenchPreview />
              </div>
            </div>
          </div>
        </section>

        {/* Open Standards */}
        <section id="standards" className="border-b border-border bg-muted/20 py-8 scroll-mt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">Cryptography</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">W3C WebCrypto</div>
              </div>
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">AST parser</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">Babel AST</div>
              </div>
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">Bytecode</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">WebAssembly</div>
              </div>
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">Documents</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">ISO 32000 PDF</div>
              </div>
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">Tokens</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">RFC 7519 JWT</div>
              </div>
              <div className="rounded-lg border border-border bg-card px-4 py-3">
                <div className="text-xs text-muted-foreground">Images</div>
                <div className="mt-0.5 text-sm font-medium text-foreground">Canvas 2D</div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture: Asymmetric 2-Column Breakdown */}
        <section id="architecture" className="border-b border-border py-16 lg:py-24 scroll-mt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="space-y-8">
                <div className="space-y-3">
                  <h2 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                    Local execution without server roundtrips
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Sensitive payloads, JWT secrets, and internal PDF contracts stay inside your browser tab and are cleared when the tab closes.
                  </p>
                </div>

                <dl className="divide-y divide-border border-t border-b border-border">
                  <div className="flex items-start gap-4 py-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                      <Icon icon="lucide:shield-check" className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-foreground">Zero-egress sandbox</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        No remote API calls are made to format JSON, verify HMAC signatures, or compress documents.
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                      <Icon icon="lucide:command" className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-foreground">Keyboard command bar</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Press <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">Ctrl K</kbd> anywhere to jump between all {TOOLS.length} utilities.
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                      <Icon icon="lucide:file-down" className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-foreground">In-memory PDF and image engine</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Merge, split, compress, and watermark multi-page PDFs and images using pdf-lib, JSZip, and Canvas 2D without upload caps.
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Concrete Execution Ledger */}
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-muted/40 px-5 py-3">
                  <span className="text-xs font-medium text-foreground">Runtime inspection</span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    0 B outbound
                  </span>
                </div>

                <div className="divide-y divide-border font-mono text-xs">
                  <div className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-muted-foreground">JSON Formatter</span>
                    <span className="text-foreground tabular-nums">0.14 ms in-memory</span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-muted-foreground">Compress PDF (14.8 MB)</span>
                    <span className="text-foreground tabular-nums">140 ms via pdf-lib</span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-muted-foreground">JWT HS256 Verify</span>
                    <span className="text-foreground tabular-nums">0.31 ms via WebCrypto</span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-muted-foreground">Babel AST Parse</span>
                    <span className="text-foreground tabular-nums">0.18 ms local thread</span>
                  </div>
                  <div className="flex items-center justify-between bg-muted/25 px-5 py-3.5">
                    <span className="text-muted-foreground">Remote telemetry requests</span>
                    <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                      0 requests
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section id="comparison" className="border-b border-border py-16 lg:py-24 scroll-mt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                DevKit compared to cloud utilities
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                How local browser execution compares against remote converters and online formatters.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                    <th scope="col" className="px-5 py-3.5 font-medium text-foreground">
                      Metric
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-medium text-foreground">
                      DevKit
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-medium text-muted-foreground">
                      Cloud converters
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs sm:text-sm">
                  <tr className="transition-colors hover:bg-muted/25">
                    <td className="px-5 py-4 font-medium text-foreground">Network data egress</td>
                    <td className="px-5 py-4 font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                      0 B
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      Full payload uploaded to remote servers
                    </td>
                  </tr>
                  <tr className="transition-colors hover:bg-muted/25">
                    <td className="px-5 py-4 font-medium text-foreground">Execution latency</td>
                    <td className="px-5 py-4 font-mono text-foreground tabular-nums">
                      &lt; 1 ms local
                    </td>
                    <td className="px-5 py-4 font-mono text-muted-foreground tabular-nums">
                      500 to 4,000 ms
                    </td>
                  </tr>
                  <tr className="transition-colors hover:bg-muted/25">
                    <td className="px-5 py-4 font-medium text-foreground">Offline availability</td>
                    <td className="px-5 py-4 text-foreground">
                      Works offline via PWA cache
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      Requires active connection
                    </td>
                  </tr>
                  <tr className="transition-colors hover:bg-muted/25">
                    <td className="px-5 py-4 font-medium text-foreground">File size ceiling</td>
                    <td className="px-5 py-4 text-foreground">
                      Bound only by device memory
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      5 MB to 15 MB free tier cap
                    </td>
                  </tr>
                  <tr className="transition-colors hover:bg-muted/25">
                    <td className="px-5 py-4 font-medium text-foreground">Logs and tracking</td>
                    <td className="px-5 py-4 text-foreground">
                      Zero telemetry or ads
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      Server logs, cookies, paywalls
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Complete Tool Catalog */}
        <section id="catalog" className="py-16 lg:py-24 scroll-mt-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ToolMatrix />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border bg-muted/15 py-16 lg:py-24 scroll-mt-14">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                Frequently asked questions
              </h2>
              <p className="text-sm text-muted-foreground">
                Details on client-side execution, offline storage, and document processing.
              </p>
            </div>

            <div className="mt-8">
              <FaqList />
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-border py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                  Open the workbench in your browser
                </h2>
                <p className="text-sm text-muted-foreground">
                  Format payloads, inspect tokens, and process PDFs locally without creating an account.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/dashboard">
                  <Button size="lg" className="h-11 gap-2 px-5 text-sm font-medium active:scale-[0.98]">
                    <span>Launch workbench</span>
                    <Icon icon="lucide:arrow-right" className="size-4" aria-hidden="true" />
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={() => openPalette()}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
                >
                  <Icon icon="lucide:search" className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span>Search</span>
                  <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                    Ctrl K
                  </kbd>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20 py-14 text-xs text-muted-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-5">
            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded border border-border bg-card text-[11px] font-medium text-foreground">
                  DK
                </span>
                <span className="text-sm font-medium text-foreground">DevKit</span>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                Client-side developer workstation running formatters, AST parsers, cryptographic generators, and document tools inside local browser memory.
              </p>
            </div>

            <div>
              <p className="mb-3 text-xs font-medium text-foreground">Document and media</p>
              <ul className="space-y-2">
                <li><Link href="/tools/pdf-merge" className="transition-colors hover:text-foreground">Merge PDF</Link></li>
                <li><Link href="/tools/pdf-split" className="transition-colors hover:text-foreground">Split PDF</Link></li>
                <li><Link href="/tools/pdf-compress" className="transition-colors hover:text-foreground">Compress PDF</Link></li>
                <li><Link href="/tools/image-to-pdf" className="transition-colors hover:text-foreground">Image to PDF</Link></li>
                <li><Link href="/tools/pdf-organize" className="transition-colors hover:text-foreground">Organize PDF</Link></li>
                <li><Link href="/tools/image-resizer" className="transition-colors hover:text-foreground">Image Resizer</Link></li>
              </ul>
            </div>

            <div>
              <p className="mb-3 text-xs font-medium text-foreground">Code and analysis</p>
              <ul className="space-y-2">
                <li><Link href="/tools/ast-explorer" className="transition-colors hover:text-foreground">AST Explorer</Link></li>
                <li><Link href="/tools/wasm-explorer" className="transition-colors hover:text-foreground">WASM Explorer</Link></li>
                <li><Link href="/tools/json-typescript" className="transition-colors hover:text-foreground">JSON to TypeScript</Link></li>
                <li><Link href="/tools/diff-checker" className="transition-colors hover:text-foreground">Diff Checker</Link></li>
                <li><Link href="/tools/regex-playground" className="transition-colors hover:text-foreground">Regex Playground</Link></li>
                <li><Link href="/tools/api-tester" className="transition-colors hover:text-foreground">API Tester</Link></li>
              </ul>
            </div>

            <div>
              <p className="mb-3 text-xs font-medium text-foreground">Navigation</p>
              <ul className="space-y-2">
                <li><Link href="/dashboard" className="transition-colors hover:text-foreground">Dashboard</Link></li>
                <li><Link href="/tools" className="transition-colors hover:text-foreground">All {TOOLS.length} tools</Link></li>
                <li><Link href="/history" className="transition-colors hover:text-foreground">Local history</Link></li>
                <li><a href="#catalog" className="transition-colors hover:text-foreground">Tool catalog</a></li>
                <li><a href="#comparison" className="transition-colors hover:text-foreground">Comparison</a></li>
                <li><a href="#faq" className="transition-colors hover:text-foreground">FAQ</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-border pt-6 text-[11px]">
            <p>© {new Date().getFullYear()} DevKit. Free and open source under MIT License.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* Interactive Workbench Preview */

type UtilityTab = "json" | "jwt" | "ast" | "pdf";

function WorkbenchPreview() {
  const [activeTab, setActiveTab] = useState<UtilityTab>("json");
  const [formatMode, setFormatMode] = useState<"pretty" | "compact">("pretty");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-left">
      {/* Tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <PreviewTab
            active={activeTab === "json"}
            onClick={() => setActiveTab("json")}
            icon="lucide:braces"
            label="JSON"
          />
          <PreviewTab
            active={activeTab === "jwt"}
            onClick={() => setActiveTab("jwt")}
            icon="lucide:key"
            label="JWT"
          />
          <PreviewTab
            active={activeTab === "ast"}
            onClick={() => setActiveTab("ast")}
            icon="lucide:binary"
            label="AST"
          />
          <PreviewTab
            active={activeTab === "pdf"}
            onClick={() => setActiveTab("pdf")}
            icon="lucide:file-down"
            label="Compress PDF"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {activeTab === "json" && (
            <div className="flex items-center overflow-hidden rounded-md border border-border bg-background">
              <button
                type="button"
                onClick={() => setFormatMode("pretty")}
                className={cn(
                  "cursor-pointer px-2 py-1 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                  formatMode === "pretty"
                    ? "bg-foreground font-medium text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Prettify
              </button>
              <button
                type="button"
                onClick={() => setFormatMode("compact")}
                className={cn(
                  "cursor-pointer px-2 py-1 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                  formatMode === "compact"
                    ? "bg-foreground font-medium text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Minify
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          >
            <Icon icon={copied ? "lucide:check" : "lucide:copy"} className="size-3" aria-hidden="true" />
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div className="min-h-[240px] overflow-x-auto bg-background/60 p-4 font-mono text-xs leading-relaxed sm:p-5">
        {activeTab === "json" && (
          <div className="space-y-1">
            {formatMode === "pretty" ? (
              <>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">1</span>
                  <span className="text-muted-foreground">&#123;</span>
                </div>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">2</span>
                  <span className="pl-4">
                    <span className="text-foreground">&quot;tool&quot;</span>
                    <span className="text-muted-foreground">: </span>
                    <span className="text-emerald-600 dark:text-emerald-400">&quot;json-formatter&quot;</span>
                    <span className="text-muted-foreground">,</span>
                  </span>
                </div>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">3</span>
                  <span className="pl-4">
                    <span className="text-foreground">&quot;networkEgressBytes&quot;</span>
                    <span className="text-muted-foreground">: </span>
                    <span className="text-foreground">0</span>
                    <span className="text-muted-foreground">,</span>
                  </span>
                </div>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">4</span>
                  <span className="pl-4">
                    <span className="text-foreground">&quot;executionMs&quot;</span>
                    <span className="text-muted-foreground">: </span>
                    <span className="text-foreground">0.14</span>
                    <span className="text-muted-foreground">,</span>
                  </span>
                </div>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">5</span>
                  <span className="pl-4">
                    <span className="text-foreground">&quot;runtime&quot;</span>
                    <span className="text-muted-foreground">: </span>
                    <span className="text-emerald-600 dark:text-emerald-400">&quot;browser-memory&quot;</span>
                  </span>
                </div>
                <div className="flex gap-4">
                  <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">6</span>
                  <span className="text-muted-foreground">&#125;</span>
                </div>
              </>
            ) : (
              <div className="flex gap-4">
                <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">1</span>
                <span className="break-all text-foreground">
                  &#123;&quot;tool&quot;:&quot;json-formatter&quot;,&quot;networkEgressBytes&quot;:0,&quot;executionMs&quot;:0.14,&quot;runtime&quot;:&quot;browser-memory&quot;&#125;
                </span>
              </div>
            )}
          </div>
        )}

        {activeTab === "jwt" && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-border pb-2 text-[11px] text-emerald-600 dark:text-emerald-400">
              <Icon icon="lucide:check-circle" className="size-3.5" aria-hidden="true" />
              <span>HS256 signature verified via WebCrypto</span>
            </div>
            <div className="space-y-1">
              <div className="flex gap-4">
                <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">1</span>
                <span className="text-muted-foreground">&#47;&#47; Header &#123;&quot;alg&quot;: &quot;HS256&quot;, &quot;typ&quot;: &quot;JWT&quot;&#125;</span>
              </div>
              <div className="flex gap-4">
                <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">2</span>
                <span className="pl-4">
                  <span className="text-foreground">&quot;sub&quot;</span>: <span className="text-emerald-600 dark:text-emerald-400">&quot;usr_0x9948&quot;</span>,
                </span>
              </div>
              <div className="flex gap-4">
                <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">3</span>
                <span className="pl-4">
                  <span className="text-foreground">&quot;scope&quot;</span>: <span className="text-emerald-600 dark:text-emerald-400">&quot;local:sandbox&quot;</span>,
                </span>
              </div>
              <div className="flex gap-4">
                <span className="w-5 select-none text-right text-muted-foreground/50 tabular-nums">4</span>
                <span className="pl-4">
                  <span className="text-foreground">&quot;exp&quot;</span>: <span className="text-foreground">1796294400</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "ast" && (
          <div className="space-y-1.5 text-[11px]">
            <div className="border-b border-border pb-2 text-muted-foreground">
              Babel AST parser (0.18 ms)
            </div>
            <div className="pt-1 text-foreground">Program (body: 1)</div>
            <div className="pl-4 text-muted-foreground">
              └─ <span className="text-foreground">VariableDeclaration</span> (kind: &quot;const&quot;)
            </div>
            <div className="pl-8 text-muted-foreground">
              ├─ <span className="text-foreground">Identifier</span> (name: &quot;storage&quot;)
            </div>
            <div className="pl-8 text-muted-foreground">
              └─ <span className="text-foreground">ObjectExpression</span> (properties: 3)
            </div>
          </div>
        )}

        {activeTab === "pdf" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-foreground">contract-q4.pdf</span>
              <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                42.6% smaller
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <div className="text-[11px] text-muted-foreground">Original</div>
                <div className="mt-0.5 text-sm text-foreground tabular-nums">14.8 MB</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Compressed</div>
                <div className="mt-0.5 text-sm text-foreground tabular-nums">8.5 MB</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Uploaded</div>
                <div className="mt-0.5 text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">0 B</div>
              </div>
            </div>
            <div className="pt-1">
              <Link
                href="/tools/pdf-compress"
                className="inline-flex items-center gap-1.5 text-[11px] text-foreground underline underline-offset-4 hover:opacity-80"
              >
                <span>Open Compress PDF</span>
                <Icon icon="lucide:arrow-right" className="size-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-4 py-2 font-mono text-[11px] text-muted-foreground">
        <div className="flex items-center gap-4 tabular-nums">
          <span className="text-foreground">Ln 4, Col 2</span>
          <span>UTF-8</span>
        </div>
        <div className="flex items-center gap-4 tabular-nums">
          <span className="text-foreground">0.14 ms</span>
          <span className="text-emerald-600 dark:text-emerald-400">0 B egress</span>
        </div>
      </div>
    </div>
  );
}

function PreviewTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        active
          ? "border border-border bg-background font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
    >
      <Icon icon={icon} className="size-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

/* Tool Catalog Matrix */

function ToolMatrix() {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = useMemo(() => {
    let list = TOOLS;
    if (selectedCategory !== "all") {
      list = list.filter((t) => t.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }
    return list;
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            All {TOOLS.length} utilities
          </h2>
          <p className="text-sm text-muted-foreground">
            Filter by category or keyword.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label htmlFor="catalog-search" className="sr-only">
            Search tools
          </label>
          <div className="relative">
            <Icon
              icon="lucide:search"
              className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
            selectedCategory === "all"
              ? "bg-foreground text-background"
              : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          All ({TOOLS.length})
        </button>

        {CATEGORIES.map((cat) => {
          const count = TOOLS.filter((t) => t.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                selectedCategory === cat.id
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          No tools found matching &ldquo;{searchQuery}&rdquo;
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <article className="flex h-full flex-col justify-between space-y-3 rounded-xl border border-border bg-card p-4 transition-colors duration-150 group-hover:bg-muted/40">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <ToolIcon icon={tool.icon} accent={tool.accent} className="size-8" />
                    <span className="text-[11px] text-muted-foreground capitalize">
                      {tool.category}
                    </span>
                  </div>
                  <h3 className="flex items-center justify-between text-sm font-medium text-foreground">
                    <span>{tool.name}</span>
                    <Icon
                      icon="lucide:arrow-right"
                      className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {tool.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                  <span className="font-mono">/tools/{tool.slug}</span>
                  {tool.popular && <span className="text-foreground">Popular</span>}
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* FAQ Accordion */

const FAQS = [
  {
    q: "How does DevKit ensure zero server transmissions?",
    a: "Every tool executes strictly inside your browser tab using native JavaScript, WebAssembly, HTML5 Canvas, and the WebCrypto API. Network requests are never initiated to process payloads, files, keys, or tokens.",
  },
  {
    q: "Does DevKit function completely offline?",
    a: "Yes. DevKit registers a Service Worker and manifest file as a Progressive Web App (PWA). Once loaded in your browser, all utilities remain operational without an internet connection.",
  },
  {
    q: "Where are user settings and transformation histories stored?",
    a: "User preferences, pinned favorites, and recent executions are saved solely in your browser's private localStorage. Data is never synchronized to a cloud backend and can be purged at any time from the History view.",
  },
  {
    q: "Are there any usage quotas, account requirements, or fees?",
    a: "No. DevKit is free and open source under the MIT License. There are no subscriptions, API rate limits, paywalls, or accounts.",
  },
  {
    q: "How are PDF documents compressed and edited without a server?",
    a: "PDF merging, splitting, organizing, and compression run in browser memory using pdf-lib and JSZip. Image resizing, format conversion, and watermarking use the native HTML5 Canvas 2D context.",
  },
];

function FaqList() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-2">
      {FAQS.map((faq, idx) => {
        const isOpen = openIdx === idx;
        const buttonId = `faq-btn-${idx}`;
        const panelId = `faq-panel-${idx}`;

        return (
          <div
            key={faq.q}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <button
              type="button"
              id={buttonId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full cursor-pointer items-center justify-between p-4 text-left text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>{faq.q}</span>
              <Icon
                icon="lucide:chevron-down"
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none",
                  isOpen && "rotate-180 text-foreground"
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="border-t border-border bg-muted/15 px-4 py-3 text-sm leading-relaxed text-muted-foreground"
              >
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
