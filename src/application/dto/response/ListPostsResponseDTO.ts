// DTO de Response para ListPostsUseCase
// Outputs esperados:
// - posts: PostDTO[]
// - total: number
// - page: number
// - pageSize: number

export interface PostListItemDTO {
	id: number;
	title: string;
	category: { id: number; name: string };
	author: { id: number; name: string };
	publishedAt?: Date;
}

export interface ListPostsResponseDTO {
	posts: PostListItemDTO[];
	total: number;
	page: number;
	pageSize: number;
}