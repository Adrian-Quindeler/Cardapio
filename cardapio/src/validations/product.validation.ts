import { z } from "zod";
import { isValidImagePublicId, isValidImageUrl } from "@/validations/image.validation";

const statusSchema = z.enum(["active", "inactive"]);

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  description: z.string().trim().optional().default(""),
  subcategoryId: z.string().min(1, "Subcategoria é obrigatória"),
  retailPrice: z.number().min(0, "Preço varejo deve ser >= 0"),
  wholesalePrice: z.number().min(0, "Preço atacado deve ser >= 0"),
  wholesaleQuantity: z.number().int().min(1).default(50),
  imageUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(isValidImageUrl, "URL de imagem inválida"),
  imagePublicId: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((value) => isValidImagePublicId(value, "cardapio/products"), "Imagem inválida"),
  displayOrder: z.number().int().min(0).default(0),
  status: statusSchema.default("active"),
});

export const updateProductSchema = createProductSchema;

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
