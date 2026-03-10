import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

const preferenceSchema = z.object({
  locale: z.enum(["am", "en"]).optional(),
  theme: z.enum(["light", "dark"]).optional(),
  favicon: z.enum(["mark", "orbit", "accent"]).optional(),
});

export async function POST(request: Request) {
  const payload = preferenceSchema.parse(await request.json());
  const cookieStore = await cookies();

  if (payload.locale) {
    cookieStore.set("awde-locale", payload.locale, {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
    });
  }

  if (payload.theme) {
    cookieStore.set("awde-theme", payload.theme, {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
    });
  }

  if (payload.favicon) {
    cookieStore.set("awde-favicon", payload.favicon, {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
    });
  }

  return NextResponse.json({ ok: true });
}
