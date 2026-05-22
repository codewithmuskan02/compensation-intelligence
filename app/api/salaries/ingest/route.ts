import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateIngestPayload } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, errors: { _form: "Invalid JSON body" } },
        { status: 400 }
      );
    }

    const validation = validateIngestPayload(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { success: false, errors: validation.errors },
        { status: 400 }
      );
    }

    const data = validation.data;

    const duplicate = await prisma.salary.findFirst({
      where: {
        company: data.company,
        role: data.role,
        level: data.level,
        location: data.location,
        base_salary: data.base_salary,
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          errors: { _form: "Duplicate entry exists" },
        },
        { status: 409 }
      );
    }

    const salary = await prisma.salary.create({
      data,
    });

    return NextResponse.json(
      { success: true, message: "Salary entry created successfully", data: salary },
      { status: 201 }
    );
  } catch (error) {
    console.error("Ingest error:", error);
    return NextResponse.json(
      { success: false, errors: { _form: "Internal server error" } },
      { status: 500 }
    );
  }
}
