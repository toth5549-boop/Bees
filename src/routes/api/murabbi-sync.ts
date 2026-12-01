import { createFileRoute } from "@tanstack/react-router";
import { runCloud } from "@/lib/murabbi-cloud.server";

export const Route = createFileRoute("/api/murabbi-sync")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        try {
          const body = await request.json() as Record<string, unknown>;
          const result = await runCloud({
            action: "push",
            ops: Array.isArray(body.ops) ? body.ops as Record<string, unknown>[] : [],
            proof: body.proof as { login: string; hash: string } | undefined,
            ack: true,
            session: typeof body.session === "string" ? body.session : undefined,
          });
          return Response.json(result);
        } catch (error) {
          return Response.json({ ok: false, configured: true, error: error instanceof Error ? error.message : "cloud_failed" }, { status: 400 });
        }
      },
    },
  },
});
