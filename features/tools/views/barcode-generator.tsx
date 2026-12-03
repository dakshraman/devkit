"use client";

import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyButton, DownloadButton } from "@/components/ui/copy-button";
import { Panel, Shell } from "@/features/tools/tool-layout";
import {
  encodeBarcode,
  renderBarcodeSvg,
  type BarcodeFormat,
} from "@/lib/barcode";
import type { Tool } from "@/types";

const FORMATS: {
  id: BarcodeFormat;
  label: string;
  sample: string;
  hint: string;
}[] = [
  { id: "code128", label: "Code 128", sample: "DEVKIT-2026", hint: "Any ASCII text (letters, numbers, symbols)" },
  { id: "ean13", label: "EAN-13", sample: "400638133393", hint: "12 or 13 digits (check digit auto-computed for 12)" },
  { id: "upca", label: "UPC-A", sample: "03600029145", hint: "11 or 12 digits (check digit auto-computed for 11)" },
  { id: "code39", label: "Code 39", sample: "INV-4096", hint: "A–Z, 0–9, - . $ / + % and space" },
  { id: "itf", label: "ITF (2 of 5)", sample: "12345678", hint: "Even number of digits (0–9)" },
];

export default function BarcodeGeneratorTool({ tool }: { tool: Tool }) {
  const [format, setFormat] = useState<BarcodeFormat>("code128");
  const [value, setValue] = useState("DEVKIT-2026");
  const [barWidth, setBarWidth] = useState(2);
  const [height, setHeight] = useState(96);
  const [showText, setShowText] = useState(true);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [pngError, setPngError] = useState("");

  const activeFormat = FORMATS.find((f) => f.id === format) ?? FORMATS[0];

  const { svg, error, displayText } = useMemo(() => {
    if (!value.trim()) {
      return { svg: "", error: "", displayText: "" };
    }
    try {
      const encoded = encodeBarcode(format, value);
      const rendered = renderBarcodeSvg(encoded, {
        barWidth,
        height,
        showText,
        fgColor,
        bgColor,
      });
      return { svg: rendered, error: "", displayText: encoded.displayText };
    } catch (err) {
      return {
        svg: "",
        error: err instanceof Error ? err.message : "Invalid barcode input.",
        displayText: "",
      };
    }
  }, [format, value, barWidth, height, showText, fgColor, bgColor]);

  const svgDataUri = useMemo(
    () => (svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : ""),
    [svg]
  );

  const handleFormatChange = (next: BarcodeFormat) => {
    setFormat(next);
    const meta = FORMATS.find((f) => f.id === next);
    if (meta) setValue(meta.sample);
    setPngError("");
  };

  const downloadPng = async () => {
    if (!svgDataUri) return;
    setPngError("");
    try {
      const img = new window.Image();
      img.decoding = "async";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not render SVG to PNG."));
        img.src = svgDataUri;
      });
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, img.width * scale);
      canvas.height = Math.max(1, img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setPngError("Canvas 2D context is unavailable.");
        return;
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) {
        setPngError("Failed to export PNG.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `barcode-${format}-${displayText || "output"}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPngError(err instanceof Error ? err.message : "Failed to export PNG.");
    }
  };

  return (
    <Shell tool={tool}>
      <Panel
        title="Barcode generator"
        description="Generate Code 128, EAN-13, UPC-A, Code 39, and ITF barcodes locally as SVG or PNG."
      >
        <div className="space-y-6">
          {/* Format selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">Symbology</label>
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleFormatChange(f.id)}
                  className={`h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors ${
                    format === f.id
                      ? "bg-foreground text-background"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{activeFormat.hint}</p>
          </div>

          {/* Value input */}
          <div className="space-y-2">
            <label htmlFor="barcode-value" className="text-xs font-medium text-foreground">
              Value
            </label>
            <Input
              id="barcode-value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={activeFormat.sample}
              className="font-mono"
            />
          </div>

          {/* Appearance controls */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="bar-width" className="text-xs text-muted-foreground">
                Bar width ({barWidth}px)
              </label>
              <input
                id="bar-width"
                type="range"
                min={1}
                max={4}
                step={1}
                value={barWidth}
                onChange={(e) => setBarWidth(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bar-height" className="text-xs text-muted-foreground">
                Bar height ({height}px)
              </label>
              <input
                id="bar-height"
                type="range"
                min={48}
                max={160}
                step={8}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="space-y-1">
                <label htmlFor="bar-fg" className="block text-xs text-muted-foreground">
                  Bars
                </label>
                <input
                  id="bar-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-8 w-12 cursor-pointer rounded border border-border bg-card p-0.5"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="bar-bg" className="block text-xs text-muted-foreground">
                  Background
                </label>
                <input
                  id="bar-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-8 w-12 cursor-pointer rounded border border-border bg-card p-0.5"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 sm:pt-0">
              <input
                id="bar-show-text"
                type="checkbox"
                checked={showText}
                onChange={(e) => setShowText(e.target.checked)}
                className="size-4 rounded border-border accent-primary"
              />
              <label htmlFor="bar-show-text" className="cursor-pointer text-xs text-foreground">
                Show label text
              </label>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500">
              <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {pngError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500">
              <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
              <span>{pngError}</span>
            </div>
          )}

          {/* Preview + Actions */}
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="flex min-h-[180px] items-center justify-center overflow-x-auto rounded-xl border border-border bg-background p-6">
              {svgDataUri ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={svgDataUri}
                  alt={`Barcode ${displayText}`}
                  className="max-w-full rounded"
                />
              ) : (
                <span className="text-xs text-muted-foreground">
                  Enter a value above to generate a barcode
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <CopyButton
                  value={svg}
                  label="Copy SVG"
                  toolSlug={tool.slug}
                  toolName={tool.name}
                />
                {svg && (
                  <DownloadButton
                    content={svg}
                    filename={`barcode-${format}-${displayText || "output"}.svg`}
                    mime="image/svg+xml"
                    label="Download SVG"
                  />
                )}
                {svg && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void downloadPng()}
                    className="gap-1.5"
                  >
                    <Icon icon="lucide:download" className="size-3.5" />
                    <span>Download PNG</span>
                  </Button>
                )}
              </div>
              {displayText && (
                <p className="text-xs text-muted-foreground font-mono">
                  Encoded: {displayText}
                </p>
              )}
            </div>
          </div>
        </div>
      </Panel>
    </Shell>
  );
}
