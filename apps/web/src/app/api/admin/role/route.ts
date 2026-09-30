import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { users } from "@slotly/db/schema";

export async function POST() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Upgrade current user to admin
  await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.id, session.user.id));

  return NextResponse.json({ success: true, role: "admin" });
}
