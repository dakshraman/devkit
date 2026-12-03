"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/copy-button";
import { Shell, Panel } from "@/features/tools/tool-layout";
import type { Tool } from "@/types";

export default function QrTool({ tool }: { tool: Tool }) {
  const [text, setText] = useState("https://devkit.local");
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!text.trim()) return;
    let active = true;
    QRCode.toDataURL(text, { margin: 1, width: 340, errorCorrectionLevel: "M" })
      .then((url) => {
        if (!active) return;
        setDataUrl(url);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setDataUrl("");
        setError(err instanceof Error ? err.message : "Failed to generate QR code.");
      });
    return () => {
      active = false;
    };
  }, [text]);
  const displayDataUrl = text.trim() ? dataUrl : "";
  const displayError = text.trim() ? error : "";
  return (
    <Shell tool={tool}>
      <Panel title="QR code generator">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Enter text or URL..." />
        {displayError && <p className="text-sm text-red-500">{displayError}</p>}
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-border bg-background p-4">
            {displayDataUrl ? (
              <Image src={displayDataUrl} alt="QR code" width={340} height={340} unoptimized className="mx-auto h-auto w-auto rounded-xl" />
            ) : (
              <span className="text-xs text-muted-foreground">Enter text above to generate a QR code</span>
            )}
          </div>
          <div className="space-y-3">
            <CopyButton value={text} toolSlug={tool.slug} toolName={tool.name} />
            {displayDataUrl && <DownloadButton content={displayDataUrl} filename="qrcode-data-uri.txt" label="Download data URI" />}
            <p className="text-sm text-muted-foreground">The QR image is generated locally in your browser.</p>
          </div>
        </div>
      </Panel>
    </Shell>
  );
}
