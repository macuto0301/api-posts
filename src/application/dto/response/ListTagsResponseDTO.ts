// DTO de Response para ListTagsUseCase
// Outputs esperados:
// - tags: Array<{ id: number; name: string; slug: string; description?: string; createdAt: Date; updatedAt: Date }>
// - total: number
// - page: number
// - pageSize: number

export interface ListTagsResponseDTO {
  tags: Array<{
    id: number;
    name: string;
    slug: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  total: number;
  page: number;
  pageSize: number;
}
