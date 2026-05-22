import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeCompany, median } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { company: string } }
) {
  try {
    const companyNormalized = normalizeCompany(
      decodeURIComponent(params.company)
    );

    const salaries = await prisma.salary.findMany({
      where: { company: companyNormalized },
      orderBy: { total_compensation: "desc" },
    });

    if (salaries.length === 0) {
      return NextResponse.json(
        { success: false, error: "No salaries found for this company" },
        { status: 404 }
      );
    }

    const totals = salaries.map((s) => s.total_compensation);
    const medianTotalCompensation = median(totals);

    const levelDistribution: Record<string, number> = {};
    for (const salary of salaries) {
      levelDistribution[salary.level] =
        (levelDistribution[salary.level] || 0) + 1;
    }

    const companyDisplay =
      salaries[0].company_display ||
      params.company.charAt(0).toUpperCase() + params.company.slice(1);

    return NextResponse.json({
      success: true,
      company: companyNormalized,
      company_display: companyDisplay,
      median_total_compensation: medianTotalCompensation,
      level_distribution: levelDistribution,
      count: salaries.length,
      data: salaries,
    });
  } catch (error) {
    console.error("GET company error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
