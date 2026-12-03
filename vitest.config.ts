import "dotenv/config";
import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  // DB-backed test files share one dev database and the CompanySettings row, so run files one at a time.
  test: { include: ["tests/**/*.test.ts"], fileParallelism: false, env: { RESEND_API_KEY: "", SMTP_HOST: "", TWILIO_ACCOUNT_SID: "", TWILIO_AUTH_TOKEN: "", TWILIO_FROM: "" } }, // tests must never send real email or SMS
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
