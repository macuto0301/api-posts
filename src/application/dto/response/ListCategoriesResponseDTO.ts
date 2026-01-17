// DTO de Response para ListCategoriesUseCase
// Outputs esperados:
// - categories: CategoryListItemDTO[]
// - total: number
// - page: number
// - pageSize: number

export interface CategoryListItemDTO {
  id: number;
  name: string;
  description?: string;
}

export interface ListCategoriesResponseDTO {
  categories: CategoryListItemDTO[];
  total: number;
  page: number;
  pageSize: number;
}
