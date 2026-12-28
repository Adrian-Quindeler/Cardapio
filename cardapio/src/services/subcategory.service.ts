import { CategoryRepository } from "@/repositories/category.repository";
import { SubcategoryRepository } from "@/repositories/subcategory.repository";
import type { CreateSubcategoryInput, UpdateSubcategoryInput } from "@/validations/subcategory.validation";

export class SubcategoryServiceError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "SubcategoryServiceError";
  }
}

export class SubcategoryService {
  constructor(
    private readonly repo = new SubcategoryRepository(),
    private readonly categories = new CategoryRepository(),
  ) {}

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async create(input: CreateSubcategoryInput) {
    await this.assertCategoryExists(input.categoryId);

    return this.repo.create({
      categoryId: input.categoryId,
      name: input.name,
      displayOrder: input.displayOrder,
      status: input.status,
    });
  }

  async update(id: string, input: UpdateSubcategoryInput) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new SubcategoryServiceError("Subcategoria não encontrada", 404);
    }

    await this.assertCategoryExists(input.categoryId);

    return this.repo.update(id, {
      categoryId: input.categoryId,
      name: input.name,
      displayOrder: input.displayOrder,
      status: input.status,
    });
  }

  private async assertCategoryExists(categoryId: string) {
    const found = await this.categories.findById(categoryId);
    if (!found) {
      throw new SubcategoryServiceError("Categoria não encontrada", 400);
    }
  }
}
