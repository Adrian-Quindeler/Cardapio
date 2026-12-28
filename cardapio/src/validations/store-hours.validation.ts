import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const storeHoursSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  openTime: z.string().regex(timeRegex, "Formato HH:mm").nullable(),
  closeTime: z.string().regex(timeRegex, "Formato HH:mm").nullable(),
  isClosed: z.boolean(),
});

export const updateStoreHoursSchema = z.array(storeHoursSchema).length(7);

export type StoreHoursInput = z.infer<typeof storeHoursSchema>;
export type UpdateStoreHoursInput = z.infer<typeof updateStoreHoursSchema>;
