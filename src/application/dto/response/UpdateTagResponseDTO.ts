// DTO de Response para UpdateTagUseCase
// Outputs esperados:
// - id: number
// - name: string
// - slug: string
// - description?: string
// - createdAt: Date
// - updatedAt: Date

export interface UpdateTagResponseDTO {
  id: number;
  name: string;
  slug: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
