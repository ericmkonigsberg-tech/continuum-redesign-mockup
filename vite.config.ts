import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// The base path, page title and search-engine setting come from the .env file for the build mode
// (.env for the mock-up, .env.site for the production build, .env.sitepreview for the review copy).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    plugins: [react()],
    base: env.VITE_BASE || "/continuum-redesign-mockup/",
  };
});
