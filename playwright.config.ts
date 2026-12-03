import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e", timeout: 60_000, workers: 1, fullyParallel: false,
  use: { baseURL: "http://localhost:3100", contextOptions: { reducedMotion: "reduce" } }, // reduced motion: no intro in the way
  webServer: { command: "OPENAI_API_KEY= GEMINI_API_KEY= RESEND_API_KEY= AUTH_GOOGLE_ID= AUTH_GOOGLE_SECRET= SMTP_HOST= TWILIO_ACCOUNT_SID= TWILIO_AUTH_TOKEN= ALLOW_MOCK_PAYMENTS=true ALLOW_LOCAL_STORAGE=true REQUIRE_ADMIN_MFA=false LOGIN_IP_LIMIT=1000 REGISTER_IP_LIMIT=1000 DISABLE_BREACH_CHECK=true ALLOW_DEV_OUTBOX=true npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: false, timeout: 60_000 },
});
