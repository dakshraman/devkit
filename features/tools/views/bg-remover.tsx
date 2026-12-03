"use client";

import Image from "next/image";
import { Icon } from "@iconify/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { InfoTile, Panel, Shell } from "@/features/tools/tool-layout";
import { prettyBytes } from "@/features/tools/tool-helpers";
import { downloadImageBlob } from "@/lib/image-utils";
import type { Tool } from "@/types";

const CHECKERBOARD =
  "linear-gradient(45deg, rgba(148,163,184,.25) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,.25) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,.25) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,.25) 75%)";

interface BgRemoverProgress {
  key: string;
  current: number;
  total: number;
}

export default function BgRemoverTool({ tool }: { tool: Tool }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const runSeqRef = useRef(0);
  const [source, setSource] = useState<{ name: string; size: number; url: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [progress, setProgress] = useState<BgRemoverProgress | null>(null);
  const [result, setResult] = useState<{ url: string; blob: Blob; size: number } | null>(null);
  const [error, setError] = useState("");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const seqRef = runSeqRef;
    return () => {
      seqRef.current++;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    const seq = ++runSeqRef.current;
    setError("");
    setResult(null);
    setProgress(null);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setSource({ name: file.name, size: file.size, url });
    await runRemoval(url, seq);
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    await onFile(e.dataTransfer.files?.[0]);
  };

  const runRemoval = async (url: string, seq: number) => {
    setProgress({ key: "loading", current: 0, total: 100 });
    try {
      const { cut } = await import("@crispcut/background-removal");
      const out = await cut(url, {
        model: "fast",
        gpu: true,
        format: "image/png",
        onProgress: (pct: number) => {
          if (seq !== runSeqRef.current) return;
          setProgress({ key: "compute", current: Math.round(pct * 100), total: 100 });
        },
      });
      if (seq !== runSeqRef.current) {
        URL.revokeObjectURL(out.url);
        return;
      }
      const outUrl = out.url;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = outUrl;
      setResult({ url: outUrl, blob: out.blob, size: out.blob.size });
      setProgress(null);
    } catch (err) {
      if (seq !== runSeqRef.current) return;
      setProgress(null);
      setError(err instanceof Error ? err.message : "Failed to remove background.");
    }
  };

  const reset = () => {
    runSeqRef.current++;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setSource(null);
    setResult(null);
    setProgress(null);
    setError("");
  };

  const progressPct = progress
    ? progress.total > 0
      ? Math.min(100, Math.round((progress.current / progress.total) * 100))
      : 0
    : 0;
  const stageLabel = !progress
    ? ""
    : progress.key === "loading"
      ? "Loading AI model…"
      : "Removing background…";

  return (
    <Shell tool={tool}>
      <Panel title="Background remover" description="AI-powered removal that runs entirely in your browser. No upload to any server.">
        {!source && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={`inline-flex w-fit items-center gap-2 rounded-lg border border-dashed p-1 transition-colors ${
              dragActive ? "border-primary bg-primary/5" : "border-border hover:border-ring/50"
            }`}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <Icon icon="lucide:wand-2" className="size-4" />
              <span>Upload or drop image</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {source && !result && !error && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile label="File" value={source.name} />
              <InfoTile label="Original size" value={prettyBytes(source.size)} />
            </div>
            <div className="flex items-center justify-center overflow-auto rounded-2xl border border-border bg-card p-3" style={{ backgroundImage: CHECKERBOARD, backgroundSize: 24 }}>
              <Image src={source.url} alt="Source image" width={0} height={0} unoptimized className="max-h-[320px] w-auto" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Icon icon="lucide:loader-2" className="size-4 animate-spin" />
                  {stageLabel}
                </span>
                <span className="tabular-nums text-muted-foreground">{progressPct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        )}
        {result && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile label="File" value={source?.name ?? "image"} />
              <InfoTile label="Output size" value={prettyBytes(result.size)} />
            </div>
            <div className="flex items-center justify-center overflow-auto rounded-2xl border border-border bg-card p-3" style={{ backgroundImage: CHECKERBOARD, backgroundSize: 24 }}>
              <Image src={result.url} alt="Background removed" width={0} height={0} unoptimized className="max-h-[320px] w-auto" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => downloadImageBlob(result.blob, (source?.name ?? "image").replace(/\.[^.]+$/, "") + "-bg-removed.png")}>
                Download PNG
              </Button>
              <Button type="button" variant="outline" onClick={reset}>
                Remove another image
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              The model only runs on your device; the input never leaves this tab.
            </p>
          </div>
        )}
      </Panel>
    </Shell>
  );
}
