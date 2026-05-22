"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/components/LoadingSpinner";
import { LEVELS } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await fetch("/api/salaries");
        const data = await res.json();
        if (data.success) {
          setTotalCount(data.count);
        }
      } catch {
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    }
    fetchCount();
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!search.trim()) return;
    const query = search.trim();
    router.push(`/salaries?search=${encodeURIComponent(query)}`);
  }

  function handleLevelFilter(level: string) {
    router.push(`/salaries?level=${level}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
          Compensation Intelligence — India Tech
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
          Understand tech compensation through standardized levels (L3–L7).
          Compare base salary, bonus, and stock across India&apos;s top companies.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mx-auto mt-10 max-w-xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company or role..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <span className="self-center text-sm text-gray-500">Quick filter:</span>
        {LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => handleLevelFilter(level)}
            className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
          >
            {level}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        <Link
          href="/salaries"
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="text-lg font-semibold text-gray-900">Browse Salaries</h2>
          <p className="mt-2 text-sm text-gray-600">
            Filter and sort all compensation entries
          </p>
        </Link>
        <Link
          href="/compare"
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="text-lg font-semibold text-gray-900">Compare Offers</h2>
          <p className="mt-2 text-sm text-gray-600">
            Side-by-side comparison of two salary packages
          </p>
        </Link>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Total Entries</h2>
          {loading ? (
            <div className="mt-4">
              <LoadingSpinner label="Fetching count..." />
            </div>
          ) : (
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {totalCount ?? 0}
            </p>
          )}
          <p className="mt-1 text-sm text-gray-500">salary data points</p>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Popular Companies</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            "Google",
            "Microsoft",
            "Amazon",
            "Flipkart",
            "Razorpay",
            "PhonePe",
            "Swiggy",
            "Infosys",
          ].map((company) => (
            <Link
              key={company}
              href={`/company/${encodeURIComponent(company.toLowerCase())}`}
              className="rounded-full bg-gray-100 px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-indigo-100 hover:text-indigo-700"
            >
              {company}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
