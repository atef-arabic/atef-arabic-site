import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { ping } from "./routes/ping";
import { catalog } from "./routes/catalog";
import { exams } from "./routes/exams";
import { me } from "./routes/me";
import { admin } from "./routes/admin";
import { home } from "./routes/home";
import { subscriptions } from "./routes/subscriptions";
import { auth } from "./auth";
import { agentMessages } from "./agent/messages";
import { sitemapXml } from "./lib/sitemap";

export const router = {
  ping,
  catalog,
  exams,
  me,
  admin,
  subscriptions,
  home,
};

export type AppRouter = typeof router;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.post("/api/agent/messages", agentMessages);

app.get("/api/sitemap.xml", async (c) => {
  const fwd = c.req.header("x-forwarded-host");
  const proto = c.req.header("x-forwarded-proto") ?? "https";
  const origin = fwd
    ? `${proto}://${fwd}`
    : (process.env.WEBSITE_URL?.replace(/\/+$/, "") ?? new URL(c.req.url).origin);
  const xml = await sitemapXml(origin);
  return c.body(xml, 200, { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" });
});

export default app;
