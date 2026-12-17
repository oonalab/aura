"use client";

import { useEffect, useState } from "react";
import { AuraMeter } from "@/lib/aura/meter";
import { AuraNumber } from "@/lib/aura/number";

interface Row {
  post: string;
  views: number;
  saves: number;
  watched: number;
}

const ROWS: Row[] = [
  { post: "Sourdough timelapse", views: 48210, saves: 1906, watched: 0.71 },
  { post: "Studio tour in one take", views: 21480, saves: 640, watched: 0.58 },
  { post: "Spring menu launch", views: 12930, saves: 402, watched: 0.44 },
  { post: "Behind the counter at 6 am", views: 9120, saves: 211, watched: 0.39 },
  { post: "Q&A: your questions", views: 4310, saves: 88, watched: 0.27 },
];

// Many numbers, all grey, all rolling in place. Mono tabular digits keep every column still
// while the values change, so the eye can scan down a column mid-update.
export default function DashboardDense() {
  const [rows, setRows] = useState(ROWS);
  useEffect(() => {
    const timer = setInterval(() => {
      setRows((all) => all.map((r, i) => ({ ...r, views: r.views + 37 * (5 - i), saves: r.saves + (i < 2 ? 3 : 1) })));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="aura-raised w-full overflow-x-auto p-2">
      <table className="w-full min-w-[30rem] text-[13px]">
        <thead>
          <tr className="aura-label text-left [&>th]:px-3 [&>th]:py-2.5 [&>th]:font-medium">
            <th>Post</th>
            <th className="text-right">Views</th>
            <th className="text-right">Saves</th>
            <th className="w-36">Watched</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.post} className="[&>td]:px-3 [&>td]:py-2.5 [&:nth-child(odd)]:bg-muted/60">
              <td className="rounded-s-lg font-medium">{row.post}</td>
              <td className="text-right">
                <AuraNumber value={row.views} />
              </td>
              <td className="text-right">
                <AuraNumber value={row.saves} />
              </td>
              <td className="rounded-e-lg">
                <span className="flex items-center gap-2">
                  <AuraMeter value={row.watched} label={`${row.post}: ${Math.round(row.watched * 100)}% watched`} className="flex-1" />
                  <span className="aura-num w-8 text-right text-muted-foreground">{Math.round(row.watched * 100)}%</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
