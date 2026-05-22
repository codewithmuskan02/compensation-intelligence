"use client";

interface LevelDistributionProps {
  distribution: Record<string, number>;
}

const LEVEL_ORDER = ["L3", "L4", "L5", "L6", "L7"];

export default function LevelDistribution({
  distribution,
}: LevelDistributionProps) {
  const entries = LEVEL_ORDER.filter((level) => distribution[level]).map(
    (level) => ({
      level,
      count: distribution[level],
    })
  );

  const maxCount = Math.max(...entries.map((e) => e.count), 1);

  if (entries.length === 0) {
    return (
      <p className="text-sm text-gray-500">No level distribution data available.</p>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map(({ level, count }) => (
        <div key={level} className="flex items-center gap-3">
          <span className="w-8 text-sm font-medium text-gray-700">{level}</span>
          <div className="flex-1">
            <div className="h-6 overflow-hidden rounded-md bg-gray-100">
              <div
                className="flex h-full items-center rounded-md bg-indigo-500 px-2 text-xs font-medium text-white transition-all"
                style={{ width: `${(count / maxCount) * 100}%`, minWidth: "2.5rem" }}
              >
                {count}
              </div>
            </div>
          </div>
          <span className="w-12 text-right text-sm text-gray-500">
            {count} {count === 1 ? "entry" : "entries"}
          </span>
        </div>
      ))}
    </div>
  );
}
