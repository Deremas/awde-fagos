import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getPublicSiteSettings } from "@/server/data/repository";

const contactSchema = z.object({
  firstName: z.string().trim().min(1).max(120),
  lastName: z.string().trim().max(120),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(10).max(5000),
});

export async function POST(request: Request) {
  try {
    if (!prisma) {
      return Response.json({ error: "Database is not configured." }, { status: 503 });
    }

    const siteSettings = await getPublicSiteSettings();

    if (!siteSettings.featureFlags.contact) {
      return Response.json({ error: "The contact desk is currently disabled." }, { status: 403 });
    }

    const parsed = contactSchema.safeParse(await request.json());

    if (!parsed.success) {
      return Response.json({ error: "Invalid contact payload." }, { status: 400 });
    }

    await prisma.contactSubmission.create({
      data: parsed.data,
    });

    return Response.json({
      message: "Your message has been received by the editorial desk.",
    });
  } catch {
    return Response.json({ error: "Contact storage is currently unavailable." }, { status: 503 });
  }
}
