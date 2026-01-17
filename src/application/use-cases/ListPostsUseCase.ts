import { ListPostsRequestDTO } from '../dto/request/ListPostsRequestDTO';
import { ListPostsResponseDTO, PostListItemDTO } from '../dto/response/ListPostsResponseDTO';
import { PostRepository } from '../../domain/ports/PostRepository';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { InvalidPostData } from '../../domain/errors/InvalidPostData';

export class ListPostsUseCase {
	constructor(
		private readonly postRepository: PostRepository,
		private readonly categoryRepository: CategoryRepository
	) {}

	async execute(request: ListPostsRequestDTO): Promise<ListPostsResponseDTO> {
		// Validar paginación si está presente
		if (request.page !== undefined && request.page < 1) {
			throw new InvalidPostData('La página debe ser mayor a 0');
		}
		if (request.pageSize !== undefined && request.pageSize < 1) {
			throw new InvalidPostData('El tamaño de página debe ser mayor a 0');
		}

		// Establecer valores por defecto
		const page = request.page ?? 1;
		const pageSize = request.pageSize ?? 10;

		// Validar categoría si está presente
		if (request.categoryId) {
			const category = await this.categoryRepository.getById(request.categoryId);
			if (!category) {
				return {
					posts: [],
					total: 0,
					page,
					pageSize
				};
			}
		}

		// Obtener posts del repositorio
		const { posts, total } = await this.postRepository.list({
			page,
			pageSize,
			categoryId: request.categoryId
		});

		// Mapear posts a DTOs
		const postDTOs: PostListItemDTO[] = posts.map(p => ({
			id: p.id,
			title: p.title,
			category: {
				id: p.categoryId,
				name: p.category?.name || 'Unknown'
			},
			author: {
				id: p.authorId,
				name: p.author?.name || 'Unknown'
			},
			publishedAt: p.publishedAt
		}));

		return {
			posts: postDTOs,
			total,
			page,
			pageSize
		};
	}
}