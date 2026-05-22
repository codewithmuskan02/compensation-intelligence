import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLevelDifference } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id1 = searchParams.get("id1");
    const id2 = searchParams.get("id2");

    if (!id1 || !id2) {
      return NextResponse.json(
        { success: false, error: "Both id1 and id2 query parameters are required" },
        { status: 400 }
      );
    }

    const [salary1, salary2] = await Promise.all([
      prisma.salary.findUnique({ where: { id: id1 } }),
      prisma.salary.findUnique({ where: { id: id2 } }),
    ]);

    if (!salary1 || !salary2) {
      return NextResponse.json(
        { success: false, error: "Salary not found" },
        { status: 404 }
      );
    }

    const totalDifference =
      Math.round((salary1.total_compensation - salary2.total_compensation) * 10) / 10;

    const levelInfo = getLevelDifference(salary1.level, salary2.level);

    return NextResponse.json({
      success: true,
      salary1,
      salary2,
      comparison: {
        total_compensation_difference: totalDifference,
        higher_total: totalDifference > 0 ? "salary1" : totalDifference < 0 ? "salary2" : "equal",
        level_difference: levelInfo.difference,
        level_description: levelInfo.description,
      },
    });
  } catch (error) {
    console.error("GET compare error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
