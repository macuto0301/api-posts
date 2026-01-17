// Use Case: ListCategoriesUseCase
// Responsabilidad: Listar categorías
// Inputs: ListCategoriesRequestDTO
// Outputs: ListCategoriesResponseDTO, errores de dominio
// Ports requeridos: CategoryRepository

import { ListCategoriesRequestDTO } from '../dto/request/ListCategoriesRequestDTO';
import { ListCategoriesResponseDTO, CategoryListItemDTO } from '../dto/response/ListCategoriesResponseDTO';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { InvalidPostData } from '../../domain/errors/InvalidPostData';

export class ListCategoriesUseCase {
	constructor(
		private readonly categoryRepository: CategoryRepository
	) {}

	async execute(request: ListCategoriesRequestDTO): Promise<ListCategoriesResponseDTO> {
		// Validar paginación
		if (request.page !== undefined && request.page < 1) {
			throw new InvalidPostData('Paginación inválida');
		}
		if (request.pageSize !== undefined && request.pageSize < 1) {
			throw new InvalidPostData('Paginación inválida');
		}
		const page = request.page ?? 1;
		const pageSize = request.pageSize ?? 10;

		// Obtener categorías desde el repositorio
		const { categories, total } = await this.categoryRepository.list({ page, pageSize });

		// Mapear a DTO
		const categoryItems: CategoryListItemDTO[] = categories.map(cat => ({
			id: cat.id,
			name: cat.name,
			description: cat.description
		}));

		return {
			categories: categoryItems,
			total,
			page,
			pageSize
		};
	}
}