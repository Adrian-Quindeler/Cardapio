import { z } from "zod";
import { isValidImagePublicId, isValidImageUrl } from "@/validations/image.validation";

export const updateStoreSettingsSchema = z.object({
  brandName: z.string().min(1, "Nome da marca é obrigatório"),
  logoUrl: z
    .string()
    .optional()
    .default("")
    .refine(isValidImageUrl, "URL de imagem inválida"),
  logoPublicId: z
    .string()
    .optional()
    .default("")
    .refine((value) => isValidImagePublicId(value, "cardapio/store/logo"), "Imagem inválida"),
  heroImageUrl: z
    .string()
    .optional()
    .default("")
    .refine(isValidImageUrl, "URL de imagem inválida"),
  heroPublicId: z
    .string()
    .optional()
    .default("")
    .refine((value) => isValidImagePublicId(value, "cardapio/store/hero"), "Imagem inválida"),
  heroAlt: z.string().optional().default(""),
});

export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;
