import { NextResponse } from "next/server";

// For MVP, upload validation happens client-side.
// This route exists as a placeholder for future server-side storage (Vercel Blob).
export async function POST() {
  return NextResponse.json({
    message: "Upload processing is handled client-side for MVP.",
  });
}
