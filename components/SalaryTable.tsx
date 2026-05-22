"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { formatCurrencyLPA } from "@/lib/utils";

export interface SalaryRow {
  id: string;
  company: string;
  company_display: string;
  role: string;
  level: string;
  location: string;
  experience_years: number;
  base_salary: number;
  bonus: number;
  stock: number;
  total_compensation: number;
}

interface SalaryTableProps {
  salaries: SalaryRow[];
  showCompare?: boolean;
  onCompareSelect?: (id: string) => void;
  sortable?: boolean;
}

type SortKey = keyof Pick<
  SalaryRow,
  | "company_display"
  | "role"
  | "level"
  | "location"
  | "experience_years"
  | "base_salary"
  | "bonus"
  | "stock"
  | "total_compensation"
>;

type SortDirection = "asc" | "desc";

export default function SalaryTable({
  salaries,
  showCompare = true,
  onCompareSelect,
  sortable = true,
}: SalaryTableProps) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("total_compensation");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedSalaries = useMemo(() => {
    if (!sortable) return salaries;
    return [...salaries].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      const numA = Number(aVal);
      const numB = Number(bVal);
      return sortDirection === "asc" ? numA - numB : numB - numA;
    });
  }, [salaries, sortKey, sortDirection, sortable]);

  function handleSort(key: SortKey) {
    if (!sortable) return;
    if (sortKey === key) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  }

  function handleCompare(id: string) {
    if (onCompareSelect) {
      onCompareSelect(id);
    } else {
      router.push(`/compare?id1=${id}`);
    }
  }

  const columns: { key: SortKey; label: string }[] = [
    { key: "company_display", label: "Company" },
    { key: "role", label: "Role" },
    { key: "level", label: "Level" },
    { key: "location", label: "Location" },
    { key: "experience_years", label: "Experience" },
    { key: "base_salary", label: "Base" },
    { key: "bonus", label: "Bonus" },
    { key: "stock", label: "Stock" },
    { key: "total_compensation", label: "Total" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.key)}
                className={`px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 ${
                  sortable ? "cursor-pointer hover:bg-gray-100" : ""
                }`}
              >
                {col.label}
                {sortable && sortKey === col.key && (
                  <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
                )}
              </th>
            ))}
            {showCompare && (
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Action
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {sortedSalaries.map((salary) => (
            <tr key={salary.id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-3 py-3">
                <Link
                  href={`/company/${encodeURIComponent(salary.company)}`}
                  className="font-medium text-indigo-600 hover:text-indigo-800"
                >
                  {salary.company_display}
                </Link>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {salary.role}
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  {salary.level}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {salary.location}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {salary.experience_years} yrs
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {formatCurrencyLPA(salary.base_salary)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {formatCurrencyLPA(salary.bonus)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                {formatCurrencyLPA(salary.stock)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-gray-900">
                {formatCurrencyLPA(salary.total_compensation)}
              </td>
              {showCompare && (
                <td className="whitespace-nowrap px-3 py-3">
                  <button
                    onClick={() => handleCompare(salary.id)}
                    className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Compare
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
