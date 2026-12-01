import { z } from "zod";
import { CATEGORIES, CITIES, IMAGE_KEYS } from "@/lib/constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(70),
  email: z.email().trim().toLowerCase().max(190),
  password: z.string().min(8).max(120),
});
export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});
export const bookingSchema = z.object({
  eventId: z.string().min(1),
  quantity: z.number().int().min(1).max(6),
});
export const eventSchema = z.object({
  title: z.string().trim().min(5).max(110),
  description: z.string().trim().min(50).max(5000),
  category: z.enum(CATEGORIES),
  city: z.enum(CITIES),
  venue: z.string().trim().min(3).max(130),
  address: z.string().trim().min(5).max(200),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  capacity: z.number().int().min(1).max(100000),
  priceCents: z.number().int().min(0).max(100000000),
  imageKey: z.enum(IMAGE_KEYS),
  status: z.enum(["DRAFT", "PUBLISHED"]),
}).refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
  message: "End time must be after the start time.", path: ["endsAt"],
}).refine((data) => data.status !== "PUBLISHED" || new Date(data.startsAt).getTime() > Date.now(), {
  message: "Published events must start in the future.", path: ["startsAt"],
});
