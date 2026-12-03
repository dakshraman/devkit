"use client";

import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { md5 } from "js-md5";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoTile, Panel, Shell } from "@/features/tools/tool-layout";
import { toHex } from "@/features/tools/tool-helpers";
import type { Tool } from "@/types";

export default function FileChecksumTool({ tool }: { tool: Tool }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jobSeqRef = useRef(0);
  const [fileName, setFileName] = useState("");
  const [size, setSize] = useState<number | null>(null);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const onFile = async (file?: File) => {
    if (!file) return;
    const seq = ++jobSeqRef.current;
    setFileName(file.name);
    setSize(file.size);
    setLoading(true);
    setError("");
    setHashes({});
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const algorithms = ["SHA-1", "SHA-256", "SHA-512"] as const;
      const results: Record<string, string> = { MD5: md5(bytes) };
      if (typeof crypto !== "undefined" && crypto.subtle) {
        for (const algorithm of algorithms) {
          results[algorithm] = toHex(await crypto.subtle.digest(algorithm, buffer));
        }
      }
      if (seq !== jobSeqRef.current) return;
      setHashes(results);
    } catch (err) {
      if (seq !== jobSeqRef.current) return;
      setError(err instanceof Error ? err.message : "Failed to hash file");
    } finally {
      if (seq === jobSeqRef.current) {
        setLoading(false);
      }
    }
  };
  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    await onFile(e.dataTransfer.files?.[0]);
  };
  return (
    <Shell tool={tool}>
      <Panel title="File checksum" description="Compute MD5, SHA-1, SHA-256 and SHA-512 hashes of any file.">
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
            <Icon icon="lucide:file-up" className="size-4" />
            <span>Choose or drop file</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        {fileName && (
          <div className="flex flex-wrap gap-2">
            <InfoTile label="File" value={fileName} />
            {size !== null && <InfoTile label="Size" value={`${(size / 1024).toFixed(1)} KB`} />}
          </div>
        )}
        {loading && <p className="text-sm text-muted-foreground">Hashing…</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {Object.entries(hashes).map(([name, hash]) => (
          <div key={name} className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
            <Badge variant="outline" className="w-16 justify-center">{name}</Badge>
            <code className="min-w-0 flex-1 break-all font-mono text-xs">{hash}</code>
            <CopyButton value={hash} toolSlug={tool.slug} toolName={tool.name} />
          </div>
        ))}
      </Panel>
    </Shell>
  );
}
