// DTO de Request para ListTagsUseCase
// Inputs esperados:
// - page: number (opcional, default 1)
// - pageSize: number (opcional, default 10)

export interface ListTagsRequestDTO {
  page?: number;
  pageSize?: number;
}
