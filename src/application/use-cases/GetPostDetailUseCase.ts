// Use Case: GetPostDetailUseCase
// Responsabilidad: Obtener detalle de un post
// Inputs: GetPostDetailRequestDTO
// Outputs: GetPostDetailResponseDTO, errores de dominio
// Ports requeridos: PostRepository

import { GetPostDetailRequestDTO } from '../dto/request/GetPostDetailRequestDTO';
import { GetPostDetailResponseDTO } from '../dto/response/GetPostDetailResponseDTO';
import { PostRepository } from '../../domain/ports/PostRepository';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { TagRepository } from '../../domain/ports/TagRepository';
import { PostNotFound } from '../../domain/errors/PostNotFound';

export class GetPostDetailUseCase {
	constructor(
		private readonly postRepository: PostRepository,
		private readonly categoryRepository: CategoryRepository,
		private readonly tagRepository: TagRepository
	) {}

	async execute(request: GetPostDetailRequestDTO): Promise<GetPostDetailResponseDTO> {
		// Obtener el post por id
		if (!this.postRepository.getById) {
			throw new Error('getById no implementado');
		}
		const post = await this.postRepository.getById(request.id);
		if (!post) {
			throw new PostNotFound('Post no encontrado');
		}

		// Obtener la categoría
		const category = await this.categoryRepository.getById(post.categoryId);

		// Obtener los tags
		let tags: { id: number; name: string }[] = [];
		if (post.tags && post.tags.length > 0) {
			tags = await Promise.all(post.tags.map(async (id: number) => {
				const tag = await this.tagRepository.getById(id);
				return tag ? { id: tag.id, name: tag.name } : null;
			}));
			tags = tags.filter(Boolean) as { id: number; name: string }[];
		}

		return {
			id: post.id,
			title: post.title,
			content: post.content,
			category: category ? { id: category.id, name: category.name } : { id: post.categoryId, name: 'N/A' },
			tags,
			author: { id: post.authorId, name: 'N/A' }, // El nombre real se obtiene por otro port si aplica
			publishedAt: post.publishedAt,
			createdAt: post.createdAt,
			updatedAt: post.updatedAt
		};
	}
}