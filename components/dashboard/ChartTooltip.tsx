"use client";

import React from "react";

export interface ChartTooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
  label?: string;
  titlePrefix?: string;
}

export function ChartTooltip({ active, payload, label, titlePrefix }: ChartTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-slate-200/90 shadow-xl shadow-slate-900/10 min-w-[170px] pointer-events-none">
      {label && (
        <div className="pb-2 mb-2 border-b border-slate-100">
          <p className="text-xs font-black text-blue-950 uppercase tracking-wider">
            {titlePrefix ? `${titlePrefix} ` : ""}{label}
          </p>
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((item, idx) => {
          const color = item.color || "#2563eb";
          return (
            <div key={idx} className="flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: color }}
                />
                <span className="font-semibold text-slate-600">{item.name || item.dataKey}</span>
              </div>
              <span className="font-black text-slate-900 font-mono text-xs">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ChartTooltip;
