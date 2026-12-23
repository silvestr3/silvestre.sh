import z from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("https://silvestre.sh"),
});

export const env = envSchema.parse(process.env);
