"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SalaryTable, { SalaryRow } from "@/components/SalaryTable";
import LoadingSpinner from "@/components/LoadingSpinner";

const LOCATIONS = ["Bangalore", "Hyderabad", "Mumbai", "Delhi", "Remote"];
const LEVELS = ["L3", "L4", "L5", "L6", "L7"];

function SalariesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [salaries, setSalaries] = useState<SalaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [company, setCompany] = useState(searchParams.get("company") || "");
  const [role, setRole] = useState(searchParams.get("role") || "");
  const [level, setLevel] = useState(searchParams.get("level") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const [companies, setCompanies] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);

  const fetchSalaries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (company) params.set("company", company);
      if (role) params.set("role", role);
      if (level) params.set("level", level);
      if (location) params.set("location", location);

      const res = await fetch(`/api/salaries?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        let results: SalaryRow[] = data.data;
        if (search.trim()) {
          const q = search.toLowerCase();
          results = results.filter(
            (s) =>
              s.company_display.toLowerCase().includes(q) ||
              s.company.toLowerCase().includes(q) ||
              s.role.toLowerCase().includes(q)
          );
        }
        setSalaries(results);

        const allRes = await fetch("/api/salaries");
        const allData = await allRes.json();
        if (allData.success) {
          const allSalaries = allData.data as SalaryRow[];
          const uniqueCompanies = Array.from(
            new Set(allSalaries.map((s) => s.company_display))
          ).sort();
          const uniqueRoles = Array.from(
            new Set(allSalaries.map((s) => s.role))
          ).sort();
          setCompanies(uniqueCompanies);
          setRoles(uniqueRoles);
        }
      } else {
        setError(data.error || "Failed to fetch salaries");
      }
    } catch {
      setError("Failed to fetch salaries");
    } finally {
      setLoading(false);
    }
  }, [company, role, level, location, search]);

  useEffect(() => {
    setLevel(searchParams.get("level") || "");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    fetchSalaries();
  }, [fetchSalaries]);

  function applyFilters() {
    const params = new URLSearchParams();
    if (company) params.set("company", company);
    if (role) params.set("role", role);
    if (level) params.set("level", level);
    if (location) params.set("location", location);
    if (search) params.set("search", search);
    router.push(`/salaries?${params.toString()}`);
  }

  function clearFilters() {
    setCompany("");
    setRole("");
    setLevel("");
    setLocation("");
    setSearch("");
    router.push("/salaries");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
        Salary Data
      </h1>
      <p className="mt-2 text-gray-600">
        Browse and filter compensation entries across Indian tech companies.
      </p>

      <div className="mt-6 grid gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            Company
          </label>
          <select
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            Level
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Levels</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            Location
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Locations</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            onClick={applyFilters}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Apply
          </button>
          <button
            onClick={clearFilters}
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

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner />
        ) : salaries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
            <p className="text-lg font-medium text-gray-500">No salaries found</p>
            <p className="mt-2 text-sm text-gray-400">
              Try adjusting your filters or search query.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-gray-500">
              Showing {salaries.length} result{salaries.length !== 1 ? "s" : ""}
            </p>
            <SalaryTable salaries={salaries} />
          </>
        )}
      </div>
    </div>
  );
}

export default function SalariesPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SalariesContent />
    </Suspense>
  );
}
