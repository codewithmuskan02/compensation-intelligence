"use client";

import { SalaryRow } from "./SalaryTable";

interface CompareSelectorProps {
  salaries: SalaryRow[];
  selectedId1: string;
  selectedId2: string;
  onSelectId1: (id: string) => void;
  onSelectId2: (id: string) => void;
}

export default function CompareSelector({
  salaries,
  selectedId1,
  selectedId2,
  onSelectId1,
  onSelectId2,
}: CompareSelectorProps) {
  function formatOption(s: SalaryRow): string {
    return `${s.company_display} — ${s.role} (${s.level}) — ${s.total_compensation} LPA`;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label
          htmlFor="salary1"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Salary 1
        </label>
        <select
          id="salary1"
          value={selectedId1}
          onChange={(e) => onSelectId1(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Select salary...</option>
          {salaries.map((s) => (
            <option key={s.id} value={s.id} disabled={s.id === selectedId2}>
              {formatOption(s)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor="salary2"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Salary 2
        </label>
        <select
          id="salary2"
          value={selectedId2}
          onChange={(e) => onSelectId2(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Select salary...</option>
          {salaries.map((s) => (
            <option key={s.id} value={s.id} disabled={s.id === selectedId1}>
              {formatOption(s)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
