// DTO de Request para UpdateTagUseCase
// Inputs esperados:
// - id: number (requerido)
// - name?: string
// - slug?: string
// - description?: string

export interface UpdateTagRequestDTO {
  id: number;
  name?: string;
  slug?: string;
  description?: string;
}
