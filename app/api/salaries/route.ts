import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeCompany } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const company = searchParams.get("company");
    const role = searchParams.get("role");
    const level = searchParams.get("level");
    const location = searchParams.get("location");

    const where: Record<string, string> = {};

    if (company) {
      where.company = normalizeCompany(company);
    }
    if (role) {
      where.role = role.trim();
    }
    if (level) {
      where.level = level.trim();
    }
    if (location) {
      where.location = location.trim();
    }

    const salaries = await prisma.salary.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { total_compensation: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: salaries.length,
      data: salaries,
    });
  } catch (error) {
    console.error("GET salaries error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
