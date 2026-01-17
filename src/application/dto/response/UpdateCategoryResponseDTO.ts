// DTO de Response para UpdateCategoryUseCase
// Outputs esperados:
// - id: number
// - name: string
// - slug: string
// - description: string
// - createdAt: Date
// - updatedAt: Date

export interface UpdateCategoryResponseDTO {
  id: number;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
