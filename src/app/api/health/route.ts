import { NextResponse } from "next/server";

/**
 * Lightweight readiness endpoint confirming the server is running without leaking secrets.
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: "ok",
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    },
    { status: 200 },
  );
}
