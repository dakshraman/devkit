"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { PDFDocument } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, Shell } from "@/features/tools/tool-layout";
import { prettyBytes } from "@/features/tools/tool-helpers";
import type { Tool } from "@/types";

type CompressionMode = "recommended" | "maximum" | "structure";

export default function PdfCompressTool({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [mode, setMode] = useState<CompressionMode>("recommended");
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState("");
  const [resultStats, setResultStats] = useState<{
    originalSize: number;
    compressedSize: number;
    savedBytes: number;
    savedPercent: number;
  } | null>(null);

  const onFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setResultStats(null);

    try {
      const buffer = await f.arrayBuffer();
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      setFile(f);
      setPdfBytes(buffer);
      setPageCount(doc.getPageCount());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read this PDF file. It may be encrypted or corrupted."
      );
      setFile(null);
      setPdfBytes(null);
      setPageCount(0);
    } finally {
      e.target.value = "";
    }
  };

  const compressPdf = async () => {
    if (!pdfBytes || !file) return;
    setCompressing(true);
    setError("");
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setResultStats(null);

    try {
      const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      let outBytes: Uint8Array;

      if (mode === "structure") {
        outBytes = await srcDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
          objectsPerTick: 50,
        });
      } else {
        // Rebuild into a clean document to drop unreferenced objects and incremental updates
        const cleanDoc = await PDFDocument.create();
        const indices = srcDoc.getPageIndices();
        const copiedPages = await cleanDoc.copyPages(srcDoc, indices);
        for (const page of copiedPages) {
          cleanDoc.addPage(page);
        }

        if (mode === "recommended") {
          const title = srcDoc.getTitle();
          const author = srcDoc.getAuthor();
          if (title) cleanDoc.setTitle(title);
          if (author) cleanDoc.setAuthor(author);
        } else {
          // Maximum mode: strip all optional metadata
          cleanDoc.setTitle("");
          cleanDoc.setAuthor("");
          cleanDoc.setSubject("");
          cleanDoc.setKeywords([]);
          cleanDoc.setProducer("");
          cleanDoc.setCreator("");
        }

        outBytes = await cleanDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
          objectsPerTick: 50,
        });
      }

      const blob = new Blob([outBytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const baseName = file.name.replace(/\.pdf$/i, "");
      const originalSize = file.size;
      const compressedSize = blob.size;
      const savedBytes = originalSize - compressedSize;
      const savedPercent =
        originalSize > 0
          ? Math.round((savedBytes / originalSize) * 1000) / 10
          : 0;

      setDownloadUrl(url);
      setDownloadName(`${baseName}-compressed.pdf`);
      setResultStats({
        originalSize,
        compressedSize,
        savedBytes,
        savedPercent,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compress PDF document."
      );
    } finally {
      setCompressing(false);
    }
  };

  const reset = () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setFile(null);
    setPdfBytes(null);
    setPageCount(0);
    setDownloadUrl(null);
    setResultStats(null);
    setError("");
  };

  return (
    <Shell tool={tool}>
      <Panel
        title="Compress PDF"
        description="Optimize PDF structure, strip unused objects, and enable object stream compression inside browser memory."
      >
        <div className="space-y-6">
          {/* Upload Area */}
          {!file ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 p-8 text-center transition-colors hover:border-primary/50">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                <Icon icon="lucide:file-down" className="size-6" />
              </div>
              <h3 className="text-sm font-semibold">Select a PDF file to compress</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Processed 100% locally in your browser. Your document never leaves your device.
              </p>
              <label className="mt-4 cursor-pointer inline-flex">
                <Button size="sm" type="button" className="pointer-events-none">
                  <Icon icon="lucide:upload" className="mr-1.5 size-4" />
                  <span>Choose PDF File</span>
                </Button>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={onFileSelected}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-6">
              {/* File Summary */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon icon="lucide:file-text" className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono tabular-nums">
                      {pageCount} {pageCount === 1 ? "page" : "pages"} • {prettyBytes(file.size)}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={reset} className="text-xs">
                  Change File
                </Button>
              </div>

              {/* Compression Mode Selector */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">Optimization level</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setMode("recommended")}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      mode === "recommended"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <div className="text-xs font-semibold text-foreground">
                      Recommended
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      Rebuilds document structure, removes unused objects, and compresses object streams.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("maximum")}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      mode === "maximum"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <div className="text-xs font-semibold text-foreground">
                      Maximum
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      Full structural rebuild plus stripping optional author, title, and producer metadata.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("structure")}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      mode === "structure"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <div className="text-xs font-semibold text-foreground">
                      Lossless Stream Only
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      Preserves all metadata and annotations while packing cross-reference object streams.
                    </p>
                  </button>
                </div>
              </div>

              {/* Action + Results */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Button
                  onClick={compressPdf}
                  disabled={compressing}
                  className="gap-2"
                >
                  <Icon icon="lucide:minimize-2" className="size-4" />
                  <span>{compressing ? "Compressing..." : "Compress PDF"}</span>
                </Button>

                {downloadUrl && resultStats && (
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={resultStats.savedBytes > 0 ? "success" : "secondary"}>
                      {resultStats.savedBytes > 0
                        ? `Saved ${prettyBytes(resultStats.savedBytes)} (${resultStats.savedPercent}% smaller)`
                        : `Already optimized (${prettyBytes(resultStats.compressedSize)})`}
                    </Badge>
                    <a
                      href={downloadUrl}
                      download={downloadName}
                      className="inline-flex"
                    >
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <Icon icon="lucide:download" className="size-3.5" />
                        <span>Download Compressed PDF</span>
                      </Button>
                    </a>
                  </div>
                )}
              </div>

              {resultStats && (
                <div className="grid grid-cols-3 gap-4 rounded-lg border border-border bg-muted/30 p-4 text-xs">
                  <div>
                    <div className="text-muted-foreground">Original size</div>
                    <div className="mt-1 font-mono text-sm font-medium text-foreground tabular-nums">
                      {prettyBytes(resultStats.originalSize)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Compressed size</div>
                    <div className="mt-1 font-mono text-sm font-medium text-foreground tabular-nums">
                      {prettyBytes(resultStats.compressedSize)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Reduction</div>
                    <div className="mt-1 font-mono text-sm font-medium text-foreground tabular-nums">
                      {resultStats.savedBytes > 0
                        ? `${resultStats.savedPercent}%`
                        : "0%"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500 flex items-center gap-2">
              <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </Panel>
    </Shell>
  );
}
