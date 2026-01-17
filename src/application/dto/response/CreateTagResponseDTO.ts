export interface CreateTagResponseDTO {
	id: number;
	name: string;
	slug: string;
	description?: string;
	createdAt: Date;
	updatedAt: Date;
}