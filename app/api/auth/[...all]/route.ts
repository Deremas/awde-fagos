import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const unavailable = async () =>
  new Response(JSON.stringify({ error: "Auth is not configured." }), {
    status: 503,
    headers: {
      "content-type": "application/json",
    },
  });

const handlers = auth
  ? toNextJsHandler(auth)
  : {
      GET: unavailable,
      POST: unavailable,
      PATCH: unavailable,
      PUT: unavailable,
      DELETE: unavailable,
    };

export const { DELETE, GET, PATCH, POST, PUT } = handlers;
