// DTO de Request para ListCategoriesUseCase
// Inputs esperados:
// - page: number (opcional, default 1)
// - pageSize: number (opcional, default 10)

export interface ListCategoriesRequestDTO {
  page?: number;
  pageSize?: number;
}
