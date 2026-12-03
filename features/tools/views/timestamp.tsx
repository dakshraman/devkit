"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InfoTile, Panel, Shell } from "@/features/tools/tool-layout";
import { nowSeconds } from "@/lib/utils";
import type { Tool } from "@/types";

export default function TimestampTool({ tool }: { tool: Tool }) {
  const [value, setValue] = useState("1735689600");
  const [mode, setMode] = useState<"unix" | "date">("unix");

  useEffect(() => {
    queueMicrotask(() => setValue(String(nowSeconds())));
  }, []);

  const date = useMemo(() => {
    if (mode === "unix") {
      if (!value.trim()) return null;
      const raw = Number(value);
      if (!Number.isFinite(raw)) return null;
      const d = new Date(Math.abs(raw) < 1e12 ? raw * 1000 : raw);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, [value, mode]);

  return (
    <Shell tool={tool}>
      <Panel title="Timestamp converter" description="Convert between epoch values and human-readable dates.">
        <Tabs value={mode} onValueChange={(v) => setMode(v as "unix" | "date")}>
          <TabsList><TabsTrigger value="unix">Unix</TabsTrigger><TabsTrigger value="date">Date</TabsTrigger></TabsList>
        </Tabs>
        {mode === "unix" ? <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="1735689600" /> : <Input type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />}
        {date ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoTile label="ISO" value={date.toISOString()} />
            <InfoTile label="Local" value={date.toLocaleString()} />
            <InfoTile label="Unix seconds" value={Math.floor(date.getTime() / 1000).toString()} />
            <InfoTile label="Unix ms" value={date.getTime().toString()} />
          </div>
        ) : (
          <p className="text-sm text-red-500">Enter a valid Unix timestamp or date.</p>
        )}
      </Panel>
    </Shell>
  );
}
