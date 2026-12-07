import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { ORPCError } from "@orpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import { homeSettings } from "../database/schema";
import { publicUrl, s3 } from "../lib/s3";
import { admin } from "../middleware/auth";

const getPreview = async () => {
  const [row] = await db.select({ key: homeSettings.previewVideoKey }).from(homeSettings).where(eq(homeSettings.id, 1));
  const key = row?.key ?? null;
  return { key, url: key ? publicUrl(key) : null };
};

export const home = {
  preview: base.handler(getPreview),
  savePreview: admin.input(z.object({ key: z.string().regex(/^previews\/[\w.-]+$/).nullable() })).handler(async ({ input }) => {
    if (input.key) {
      const file = await s3.send(new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: input.key })).catch(() => null);
      if (file?.ContentType !== "video/mp4" || !file.ContentLength) throw new ORPCError("BAD_REQUEST", { message: "ملف الفيديو مش متاح. ارفعه تاني بصيغة MP4." });
    }
    await db.insert(homeSettings).values({ id: 1, previewVideoKey: input.key })
      .onConflictDoUpdate({ target: homeSettings.id, set: { previewVideoKey: input.key } });
    return getPreview();
  }),
};
