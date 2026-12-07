// Server env vars referenced by the web API, whose types the mobile app imports.
declare namespace NodeJS {
  interface ProcessEnv {
    [key: string]: string | undefined;
  }
}
