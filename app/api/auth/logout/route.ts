import { NextRequest, NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth";
import { asApiError, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    await deleteSession();
    return NextResponse.json({ ok: true });
  } catch (error) { return asApiError(error); }
}
