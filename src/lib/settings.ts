import { z } from "zod";

export const settingsSchema = z.object({
  registeredAddress: z.string().trim().max(500).optional(),
  cin: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{21}$/, "CIN must be 21 characters").optional().or(z.literal("")),
  gstin: z.string().trim().toUpperCase().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "GSTIN format looks wrong").optional().or(z.literal("")),
  supportEmail: z.string().trim().email().optional().or(z.literal("")),
  grievanceOfficer: z.string().trim().max(200).optional(),
  detailsConfirmed: z.boolean(),
}).refine((s) => !s.detailsConfirmed || (!!s.registeredAddress && !!s.supportEmail), {
  message: "To publish company details, enter the registered address and a support email first.", path: ["detailsConfirmed"],
});
export type SettingsInput = z.infer<typeof settingsSchema>;
