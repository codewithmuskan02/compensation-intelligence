"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SalaryTable, { SalaryRow } from "@/components/SalaryTable";
import LevelDistribution from "@/components/LevelDistribution";
import LoadingSpinner from "@/components/LoadingSpinner";
import { formatCurrencyLPA } from "@/lib/utils";

interface CompanyData {
  company_display: string;
  median_total_compensation: number;
  level_distribution: Record<string, number>;
  count: number;
  data: SalaryRow[];
}

export default function CompanyPage() {
  const params = useParams();
  const companyName = params.name as string;

  const [data, setData] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCompany() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/company/${encodeURIComponent(companyName)}`
        );
        const json = await res.json();

        if (json.success) {
          setData(json);
        } else {
          setError(json.error || "No salaries found");
        }
      } catch {
        setError("Failed to load company data");
      } finally {
        setLoading(false);
      }
    }

    if (companyName) {
      fetchCompany();
    }
  }, [companyName]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/salaries"
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        ← Back to Salaries
      </Link>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-lg font-medium text-red-600">{error}</p>
          <p className="mt-2 text-sm text-gray-400">No salaries found</p>
        </div>
      ) : data ? (
        <>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            {data.company_display}
          </h1>
          <p className="mt-1 text-gray-500">{data.count} salary entries</p>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-medium uppercase tracking-wide text-gray-500">
                Median Total Compensation
              </h2>
              <p className="mt-2 text-4xl font-bold text-indigo-600">
                {formatCurrencyLPA(data.median_total_compensation)}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Level Distribution
              </h2>
              <LevelDistribution distribution={data.level_distribution} />
            </div>
          </div>

          <div className="mt-10">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">
              All Salaries at {data.company_display}
            </h2>
            <SalaryTable salaries={data.data} sortable={true} />
          </div>
        </>
      ) : null}
    </div>
  );
}
