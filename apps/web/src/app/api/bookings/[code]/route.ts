import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  return NextResponse.redirect(new URL(`/api/bookings/detail?code=${code}`, request.url));
}
