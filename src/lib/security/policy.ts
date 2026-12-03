/** Admin accounts must use two-factor authentication unless explicitly disabled (tests/local only). */
export const adminMfaRequired = () => process.env.REQUIRE_ADMIN_MFA !== "false";
/** Customers must confirm their email before requesting or paying for bookings, unless explicitly disabled (tests/local only). */
export const emailVerificationRequired = () => process.env.REQUIRE_EMAIL_VERIFICATION !== "false";
export const googleEnabled = () => !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
