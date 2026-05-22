"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CompareSelector from "@/components/CompareSelector";
import LoadingSpinner from "@/components/LoadingSpinner";
import { SalaryRow } from "@/components/SalaryTable";
import { formatCurrencyLPA, cn } from "@/lib/utils";

interface ComparisonData {
  salary1: SalaryRow;
  salary2: SalaryRow;
  comparison: {
    total_compensation_difference: number;
    higher_total: string;
    level_difference: number;
    level_description: string;
  };
}

function CompareContent() {
  const searchParams = useSearchParams();
  const [salaries, setSalaries] = useState<SalaryRow[]>([]);
  const [selectedId1, setSelectedId1] = useState(searchParams.get("id1") || "");
  const [selectedId2, setSelectedId2] = useState(searchParams.get("id2") || "");
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSalaries() {
      try {
        const res = await fetch("/api/salaries");
        const data = await res.json();
        if (data.success) {
          setSalaries(data.data);
        }
      } catch {
        setError("Failed to load salaries");
      } finally {
        setLoading(false);
      }
    }
    fetchSalaries();
  }, []);

  useEffect(() => {
    if (selectedId1 && selectedId2 && selectedId1 !== selectedId2) {
      compareSalaries();
    } else {
      setComparison(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId1, selectedId2]);

  async function compareSalaries() {
    setComparing(true);
    setError("");
    try {
      const res = await fetch(
        `/api/compare?id1=${selectedId1}&id2=${selectedId2}`
      );
      const data = await res.json();

      if (data.success) {
        setComparison(data);
      } else {
        setComparison(null);
        setError(data.error || "Salary not found");
      }
    } catch {
      setError("Failed to compare salaries");
    } finally {
      setComparing(false);
    }
  }

  function handleClear() {
    setSelectedId1("");
    setSelectedId2("");
    setComparison(null);
    setError("");
  }

  type CompareField = "base_salary" | "bonus" | "stock" | "total_compensation" | "level" | "experience_years";

  const rows: { label: string; field: CompareField; isNumeric?: boolean }[] = [
    { label: "Base Salary", field: "base_salary", isNumeric: true },
    { label: "Bonus", field: "bonus", isNumeric: true },
    { label: "Stock", field: "stock", isNumeric: true },
    { label: "Total Compensation", field: "total_compensation", isNumeric: true },
    { label: "Level", field: "level" },
    { label: "Experience", field: "experience_years", isNumeric: true },
  ];

  function getHigher(
    field: CompareField,
    s1: SalaryRow,
    s2: SalaryRow
  ): "salary1" | "salary2" | "equal" {
    const v1 = s1[field];
    const v2 = s2[field];
    if (field === "level") {
      const order: Record<string, number> = { L3: 3, L4: 4, L5: 5, L6: 6, L7: 7 };
      const o1 = order[v1 as string] ?? 0;
      const o2 = order[v2 as string] ?? 0;
      if (o1 > o2) return "salary1";
      if (o2 > o1) return "salary2";
      return "equal";
    }
    if (Number(v1) > Number(v2)) return "salary1";
    if (Number(v2) > Number(v1)) return "salary2";
    return "equal";
  }

  function formatValue(field: CompareField, value: string | number): string {
    if (field === "experience_years") return `${value} yrs`;
    if (field === "level") return String(value);
    return formatCurrencyLPA(Number(value));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
        Compare Compensation
      </h1>
      <p className="mt-2 text-gray-600">
        Select two salary entries to compare side by side.
      </p>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <CompareSelector
              salaries={salaries}
              selectedId1={selectedId1}
              selectedId2={selectedId2}
              onSelectId1={setSelectedId1}
              onSelectId2={setSelectedId2}
            />
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleClear}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Clear
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {comparing && <LoadingSpinner label="Comparing..." />}

          {comparison && !comparing && (
            <div className="mt-8 space-y-6">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                <p className="text-sm font-medium text-indigo-800">
                  Total Compensation Difference:{" "}
                  <span className="font-bold">
                    {formatCurrencyLPA(
                      Math.abs(comparison.comparison.total_compensation_difference)
                    )}
                  </span>
                  {comparison.comparison.total_compensation_difference > 0
                    ? " (Salary 1 is higher)"
                    : comparison.comparison.total_compensation_difference < 0
                    ? " (Salary 2 is higher)"
                    : " (Equal)"}
                </p>
                <p className="mt-1 text-sm text-indigo-700">
                  {comparison.comparison.level_description}
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                        Field
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                        {comparison.salary1.company_display} ({comparison.salary1.level})
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                        {comparison.salary2.company_display} ({comparison.salary2.level})
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {rows.map((row) => {
                      const higher = getHigher(
                        row.field,
                        comparison.salary1,
                        comparison.salary2
                      );
                      return (
                        <tr key={row.field}>
                          <td className="px-4 py-3 text-sm font-medium text-gray-700">
                            {row.label}
                          </td>
                          <td
                            className={cn(
                              "px-4 py-3 text-sm",
                              higher === "salary1" &&
                                "bg-green-50 font-semibold text-green-800"
                            )}
                          >
                            {formatValue(
                              row.field,
                              comparison.salary1[row.field]
                            )}
                          </td>
                          <td
                            className={cn(
                              "px-4 py-3 text-sm",
                              higher === "salary2" &&
                                "bg-green-50 font-semibold text-green-800"
                            )}
                          >
                            {formatValue(
                              row.field,
                              comparison.salary2[row.field]
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <CompareContent />
    </Suspense>
  );
}
