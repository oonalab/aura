"use client";

// Every number is mono and tabular, so a column of figures lines up without alignment tricks.
const ROWS = [
  ["Founder story", "12,480", "1,104", "8.8%"],
  ["Night shoot", "8,912", "711", "7.9%"],
  ["Behind the cut", "6,207", "98", "1.5%"],
  ["Launch day", "41,118", "3,976", "9.6%"],
];

export default function TypeTable() {
  return (
    <div className="aura-panel w-full max-w-lg overflow-x-auto p-1.5">
      <table className="w-full text-sm">
        <thead>
          <tr>
            {["Post", "Reach", "Saves", "Rate"].map((h, i) => (
              <th key={h} className={`aura-label px-3 py-2 font-medium ${i ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([post, ...nums]) => (
            <tr key={post} className="border-t border-background">
              <td className="px-3 py-2.5">{post}</td>
              {nums.map((n, i) => (
                <td key={i} className="aura-num px-3 py-2.5 text-right">
                  {n}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
