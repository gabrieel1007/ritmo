import { z } from "zod";

export const resetTokenParamsSchema = z.object({ token: z.string().min(1) });
