// DTO de Request para UpdateCategoryUseCase
// Inputs esperados:
// - id: number (requerido)
// - name: string (opcional)
// - slug: string (opcional)

export interface UpdateCategoryRequestDTO {
  id: number;
  name?: string;
  slug?: string;
}
