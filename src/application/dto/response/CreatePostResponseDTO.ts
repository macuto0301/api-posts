// DTO de Response para CreatePostUseCase
// Outputs esperados:
// - id: number
// - title: string
// - content: string
// - category: CategoryDTO
// - tags: TagDTO[]
// - author: UserDTO
// - publishedAt: Date
// - createdAt: Date
// - updatedAt: Date

export interface CategoryDTO {
	id: number;
	name: string;
}

export interface TagDTO {
	id: number;
	name: string;
}

export interface UserDTO {
	id: number;
	name: string;
	email: string;
}

export interface CreatePostResponseDTO {
	id: number;
	title: string;
	content: string;
	category: CategoryDTO;
	tags: TagDTO[];
	author: UserDTO;
	publishedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
}