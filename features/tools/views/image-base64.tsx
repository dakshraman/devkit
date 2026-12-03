"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton, DownloadButton } from "@/components/ui/copy-button";
import { Shell, Panel } from "@/features/tools/tool-layout";
import { bytesToBase64 } from "@/lib/utils";
import { imageBase64ToDataUrl } from "@/features/tools/tool-helpers";
import type { Tool } from "@/types";

export default function ImageToBase64Tool({ tool }: { tool: Tool }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [value, setValue] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");

  const onUpload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    setError("");
    try {
      setFileName(file.name);
      const array = await file.arrayBuffer();
      const bytes = new Uint8Array(array);
      const data = `data:${file.type || "image/png"};base64,${bytesToBase64(bytes)}`;
      setValue(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read image file.");
    }
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    await onUpload(e.dataTransfer.files?.[0]);
  };
  const dataUrl = useMemo(() => (mode === "decode" ? imageBase64ToDataUrl(value) : value), [mode, value]);
  const canPreview = dataUrl.length > 0;
  return (
    <Shell tool={tool}>
      <Panel title="Image ↔ Base64">
        <Tabs value={mode} onValueChange={(v) => setMode(v as "encode" | "decode")}>
          <TabsList>
            <TabsTrigger value="encode">Image → Base64</TabsTrigger>
            <TabsTrigger value="decode">Base64 → Image</TabsTrigger>
          </TabsList>
        </Tabs>
        {mode === "encode" ? (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`inline-flex w-fit items-center gap-2 rounded-lg border border-dashed p-1 transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2 text-muted-foreground"
              >
                <Icon icon="lucide:upload" className="size-4" />
                <span>Upload or drop image</span>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  onUpload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            {fileName && <p className="text-sm text-muted-foreground">{fileName}</p>}
            <Textarea value={value} onChange={(e) => setValue(e.target.value)} rows={10} className="font-mono text-[13px]" placeholder="Generated data URI appears here..." />
            <div className="flex gap-2">
              <CopyButton value={value} toolSlug={tool.slug} toolName={tool.name} />
              <DownloadButton content={value} filename="image-base64.txt" />
            </div>
          </>
        ) : (
          <>
            <Textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={8}
              className="font-mono text-[13px]"
              placeholder="Paste a base64 image string or data URI here..."
            />
            {value && !canPreview && (
              <p className="text-sm text-red-500">Not a valid base64 image string.</p>
            )}
            {canPreview && (
              <>
                <CopyButton value={dataUrl} toolSlug={tool.slug} toolName={tool.name} />
                <DownloadButton
                  content={dataUrl}
                  filename={`image.${dataUrl.match(/^data:image\/(\w+);/)?.at(1) ?? "png"}`}
                  mime="application/octet-stream"
                  label="Download image"
                />
              </>
            )}
          </>
        )}
        {canPreview && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-background p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</div>
            <Image src={dataUrl} alt="Base64 image preview" width={640} height={480} unoptimized className="mx-auto max-h-[420px] w-auto rounded-xl" />
          </div>
        )}
      </Panel>
    </Shell>
  );
}
