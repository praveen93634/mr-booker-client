import { z } from "zod";

export const serviceTypeSchema = z.enum([
  "plumbing",
  "electrical",
  "carpentry",
  "appliance_repair",
  "general",
]);

function isValidOptionalNumber(value: string, min: number, max: number): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= min && num <= max;
}

function isValidRequiredNumber(value: string, min: number, max: number): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= min && num <= max;
}

export const createEmployeeFormSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters"),
    phone: z.string().trim().min(7, "Enter a valid phone number"),
    email: z
      .string()
      .trim()
      .refine(
        (val) => !val || z.string().email().safeParse(val).success,
        "Enter a valid email address"
      ),
    password: z
      .string()
      .refine(
        (val) => !val || val.length >= 8,
        "Password must be at least 8 characters"
      ),
    serviceType: serviceTypeSchema,
    isActive: z.boolean(),
    lastAddress: z.string().trim(),
    lastLatitude: z
      .string()
      .refine(
        (val) => isValidOptionalNumber(val, -90, 90),
        "Latitude must be between -90 and 90"
      ),
    lastLongitude: z
      .string()
      .refine(
        (val) => isValidOptionalNumber(val, -180, 180),
        "Longitude must be between -180 and 180"
      ),
  })
  .refine(
    (data) => Boolean(data.lastLatitude.trim()) === Boolean(data.lastLongitude.trim()),
    {
      message: "Latitude and longitude must be provided together",
      path: ["lastLatitude"],
    }
  )
  .refine((data) => !data.password || Boolean(data.email.trim()), {
    message: "Email is required when setting a login password",
    path: ["email"],
  });

export type CreateEmployeeFormValues = z.infer<typeof createEmployeeFormSchema>;

export const updateEmployeeLocationFormSchema = z.object({
  latitude: z
    .string()
    .refine(
      (val) => isValidRequiredNumber(val, -90, 90),
      "Latitude must be a number between -90 and 90"
    ),
  longitude: z
    .string()
    .refine(
      (val) => isValidRequiredNumber(val, -180, 180),
      "Longitude must be a number between -180 and 180"
    ),
  address: z.string().trim(),
});

export type UpdateEmployeeLocationFormValues = z.infer<
  typeof updateEmployeeLocationFormSchema
>;
