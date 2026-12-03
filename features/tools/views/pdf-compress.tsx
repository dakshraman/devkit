"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, Shell } from "@/features/tools/tool-layout";
import { prettyBytes } from "@/features/tools/tool-helpers";
import type { Tool } from "@/types";

type CompressionMode = "recommended" | "maximum" | "structure";

async function deflateBytes(input: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const cs = new CompressionStream("deflate");
    const writer = cs.writable.getWriter();
    writer.write(new Uint8Array(input));
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(out);
  } catch {
    return null;
  }
}

async function recompressJpeg(
  bytes: Uint8Array,
  quality: number,
  maxDimension: number
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  if (typeof createImageBitmap === "undefined" || typeof document === "undefined") {
    return null;
  }
  try {
    const blob = new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
    const bitmap = await createImageBitmap(blob);
    let targetW = bitmap.width;
    let targetH = bitmap.height;

    if (targetW > maxDimension || targetH > maxDimension) {
      const scale = Math.min(maxDimension / targetW, maxDimension / targetH);
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return null;
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (!outBlob) return null;

    const outBuf = new Uint8Array(await outBlob.arrayBuffer());
    return { bytes: outBuf, width: targetW, height: targetH };
  } catch {
    return null;
  }
}

export default function PdfCompressTool({ tool }: { tool: Tool }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [mode, setMode] = useState<CompressionMode>("recommended");
  const [compressing, setCompressing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState("");
  const [resultStats, setResultStats] = useState<{
    originalSize: number;
    compressedSize: number;
    savedBytes: number;
    savedPercent: number;
    streamsCompressed: number;
    imagesRecompressed: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const loadPdfFile = async (f: File) => {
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
    }
  };

  const onFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    await loadPdfFile(f);
    e.target.value = "";
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.name.toLowerCase().endsWith(".pdf")) {
      await loadPdfFile(f);
    } else if (f) {
      setError("Please select a valid .pdf file.");
    }
  };

  const selectMode = (nextMode: CompressionMode) => {
    setMode(nextMode);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);
    setResultStats(null);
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
      let workDoc: PDFDocument;

      if (mode === "structure") {
        workDoc = srcDoc;
      } else {
        // Rebuild into a clean document to drop unreferenced objects and incremental updates
        workDoc = await PDFDocument.create();
        const indices = srcDoc.getPageIndices();
        const copiedPages = await workDoc.copyPages(srcDoc, indices);
        for (const page of copiedPages) {
          workDoc.addPage(page);
        }

        if (mode === "recommended") {
          const title = srcDoc.getTitle();
          const author = srcDoc.getAuthor();
          if (title) workDoc.setTitle(title);
          if (author) workDoc.setAuthor(author);
        } else {
          workDoc.setTitle("");
          workDoc.setAuthor("");
          workDoc.setSubject("");
          workDoc.setKeywords([]);
          workDoc.setProducer("");
          workDoc.setCreator("");
        }
      }

      let streamsCompressed = 0;
      let imagesRecompressed = 0;

      const jpegQuality = mode === "maximum" ? 0.48 : 0.72;
      const maxDim = mode === "maximum" ? 1200 : 1800;

      const indirectObjects = workDoc.context.enumerateIndirectObjects();
      for (const [ref, obj] of indirectObjects) {
        if (!(obj instanceof PDFRawStream)) continue;

        const dict = obj.dict;
        const subtype = dict.get(PDFName.of("Subtype"));
        const filter = dict.get(PDFName.of("Filter"));
        const rawBytes = obj.contents;

        // 1. Recompress embedded JPEG images in recommended / maximum modes
        if (
          mode !== "structure" &&
          subtype === PDFName.of("Image") &&
          filter === PDFName.of("DCTDecode") &&
          rawBytes.length > 8 * 1024
        ) {
          const recompressed = await recompressJpeg(rawBytes, jpegQuality, maxDim);
          if (recompressed && recompressed.bytes.length < rawBytes.length * 0.95) {
            const newDict = dict.clone(workDoc.context);
            newDict.set(PDFName.of("Width"), PDFNumber.of(recompressed.width));
            newDict.set(PDFName.of("Height"), PDFNumber.of(recompressed.height));
            newDict.set(PDFName.of("Length"), PDFNumber.of(recompressed.bytes.length));
            workDoc.context.assign(ref, PDFRawStream.of(newDict, recompressed.bytes));
            imagesRecompressed++;
          }
          continue;
        }

        // 2. Deflate-compress uncompressed PDF streams (content streams, fonts, etc.)
        if (!filter && rawBytes.length > 128) {
          const deflated = await deflateBytes(rawBytes);
          if (deflated && deflated.length < rawBytes.length) {
            const newDict = dict.clone(workDoc.context);
            newDict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
            newDict.set(PDFName.of("Length"), PDFNumber.of(deflated.length));
            workDoc.context.assign(ref, PDFRawStream.of(newDict, deflated));
            streamsCompressed++;
          }
        }
      }

      const outBytes = await workDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 50,
      });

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
        streamsCompressed,
        imagesRecompressed,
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
        description="Optimize PDF structure, compress streams, and re-encode embedded JPEG images inside browser memory."
      >
        <div className="space-y-6">
          {/* Upload Area */}
          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/20 hover:border-primary/50"
              }`}
            >
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon icon="lucide:file-down" className="size-6" />
              </div>
              <h3 className="text-sm font-semibold">Select or drop a PDF file to compress</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Processed 100% locally in your browser. Your document never leaves your device.
              </p>
              <div className="mt-4">
                <Button
                  size="sm"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Icon icon="lucide:upload" className="mr-1.5 size-4" />
                  <span>Choose PDF File</span>
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={onFileSelected}
                  className="hidden"
                />
              </div>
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
                <Button type="button" variant="ghost" size="sm" onClick={reset} className="text-xs">
                  Change File
                </Button>
              </div>

              {/* Compression Mode Selector */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">Optimization level</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => selectMode("recommended")}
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
                      Rebuilds document structure, compresses streams, and optimizes embedded JPEG images.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectMode("maximum")}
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
                      Aggressive JPEG downscaling and compression, stream deflate, and metadata removal.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectMode("structure")}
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
                      Preserves all image quality and metadata while compressing raw streams and object tables.
                    </p>
                  </button>
                </div>
              </div>

              {/* Action + Results */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Button
                  type="button"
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
                      <Button type="button" variant="outline" size="sm" className="gap-1.5">
                        <Icon icon="lucide:download" className="size-3.5" />
                        <span>Download Compressed PDF</span>
                      </Button>
                    </a>
                  </div>
                )}
              </div>

              {resultStats && (
                <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-muted/30 p-4 text-xs sm:grid-cols-4">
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
                  <div>
                    <div className="text-muted-foreground">Optimized</div>
                    <div className="mt-1 font-mono text-sm font-medium text-foreground tabular-nums">
                      {resultStats.imagesRecompressed} img, {resultStats.streamsCompressed} str
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500">
              <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </Panel>
    </Shell>
  );
}
