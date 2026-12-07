import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { managedAuthClient } from "@runablehq/managed-auth/client";

const config = {
  applicationId: import.meta.env.VITE_APPLICATION_ID,
  issuer: import.meta.env.VITE_RUNABLE_AUTH_ISSUER,
};

export const authClient = createAuthClient({
  baseURL: window.location.origin,
  basePath: "/api/auth",
  plugins: [
    managedAuthClient(config),
    inferAdditionalFields({
      user: { role: { type: "string", required: false }, stage: { type: "string", required: false } },
    }),
  ],
});

const TOKEN_KEY = "runable.managed-auth.token";
/** Email/password sign-in returns the bearer in a header; store it where the managed plugin reads it. */
export function captureToken(ctx: { response: Response }) {
  const token = ctx.response.headers.get("set-auth-token");
  if (token) localStorage.setItem(TOKEN_KEY, token);
}
