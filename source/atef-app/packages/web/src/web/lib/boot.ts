// Completes a returning managed (Google) sign-in before the app mounts.
// Top-level await here delays evaluation of the imports that follow it in main.tsx.
import { authClient } from "./auth";

await authClient.managedAuth.handleRedirect();
