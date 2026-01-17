// DTO de Request para ListPostsUseCase
// Inputs esperados:
// - page: number (opcional, default 1)
// - pageSize: number (opcional, default 10)
// - categoryId: number (opcional)
// - search: string (opcional)

export interface ListPostsRequestDTO {
	page?: number;
	pageSize?: number;
	categoryId?: number;
	search?: string;
}