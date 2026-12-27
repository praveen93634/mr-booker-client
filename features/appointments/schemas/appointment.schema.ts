import { z } from "zod";
import { serviceTypeSchema } from "@/features/employees/schemas/employee.schema";

export const appointmentStatusSchema = z.enum([
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

function isValidOptionalNumber(value: string, min: number, max: number): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= min && num <= max;
}

function isValidDateTime(value: string): boolean {
  if (!value.trim()) return false;
  return !Number.isNaN(new Date(value).getTime());
}

export const createAppointmentFormSchema = z
  .object({
    serviceType: serviceTypeSchema,
    customerName: z
      .string()
      .trim()
      .min(2, "Customer name must be at least 2 characters"),
    customerPhone: z.string().trim().min(7, "Enter a valid phone number"),
    customerEmail: z
      .string()
      .trim()
      .refine(
        (val) => !val || z.string().email().safeParse(val).success,
        "Enter a valid email address"
      ),
    address: z.string().trim().min(3, "Service address is required"),
    latitude: z
      .string()
      .refine(
        (val) => isValidOptionalNumber(val, -90, 90),
        "Latitude must be between -90 and 90"
      ),
    longitude: z
      .string()
      .refine(
        (val) => isValidOptionalNumber(val, -180, 180),
        "Longitude must be between -180 and 180"
      ),
    problem: z
      .string()
      .trim()
      .min(3, "Describe the service issue (min 3 characters)"),
    slotStart: z.string().refine(isValidDateTime, "Select a valid start time"),
    slotEnd: z
      .string()
      .refine(
        (val) => !val.trim() || isValidDateTime(val),
        "Select a valid end time"
      ),
  })
  .refine(
    (data) => Boolean(data.latitude.trim()) === Boolean(data.longitude.trim()),
    {
      message: "Latitude and longitude must be provided together",
      path: ["latitude"],
    }
  )
  .refine(
    (data) => {
      if (!data.slotEnd.trim()) return true;
      return (
        new Date(data.slotEnd).getTime() > new Date(data.slotStart).getTime()
      );
    },
    {
      message: "End time must be after start time",
      path: ["slotEnd"],
    }
  );

export type CreateAppointmentFormValues = z.infer<
  typeof createAppointmentFormSchema
>;

export const rescheduleAppointmentFormSchema = z
  .object({
    slotStart: z.string().refine(isValidDateTime, "Select a valid start time"),
    slotEnd: z
      .string()
      .refine(
        (val) => !val.trim() || isValidDateTime(val),
        "Select a valid end time"
      ),
  })
  .refine(
    (data) => {
      if (!data.slotEnd.trim()) return true;
      return (
        new Date(data.slotEnd).getTime() > new Date(data.slotStart).getTime()
      );
    },
    {
      message: "End time must be after start time",
      path: ["slotEnd"],
    }
  );

export type RescheduleAppointmentFormValues = z.infer<
  typeof rescheduleAppointmentFormSchema
>;
