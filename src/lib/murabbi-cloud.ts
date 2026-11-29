import { createServerFn } from "@tanstack/react-start";
import { murabbiSession } from "@/lib/murabbi-guard";

export const murabbiCloud = createServerFn({ method: "POST" })
  .middleware([murabbiSession])
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const { runCloud } = await import("./murabbi-cloud.server");
    return runCloud(data);
  });
