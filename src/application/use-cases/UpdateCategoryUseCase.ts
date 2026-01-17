// Use Case: UpdateCategoryUseCase
// Responsabilidad: Editar una categoría
// Inputs: UpdateCategoryRequestDTO
// Outputs: UpdateCategoryResponseDTO, errores de dominio
// Ports requeridos: CategoryRepository, AuthenticationPort, AuthorizationPolicy

import { UpdateCategoryRequestDTO } from '../dto/request/UpdateCategoryRequestDTO';
import { UpdateCategoryResponseDTO } from '../dto/response/UpdateCategoryResponseDTO';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { CategoryNotFound } from '../../domain/errors/CategoryNotFound';
import { CategoryAlreadyExists } from '../../domain/errors/CategoryAlreadyExists';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class UpdateCategoryUseCase {
	constructor(
		private readonly categoryRepository: CategoryRepository,
		private readonly authorizationPolicy: AuthorizationPolicy
	) {}

	async execute(request: UpdateCategoryRequestDTO, user: { id: number; role: string; name: string }): Promise<UpdateCategoryResponseDTO> {
		// Validar existencia de la categoría
		const category = await this.categoryRepository.getById(request.id);
		if (!category) {
			throw new CategoryNotFound('Categoría no encontrada');
		}

		// Validar permisos
		if (!this.authorizationPolicy.canUpdateCategory || !this.authorizationPolicy.canUpdateCategory(user, category)) {
			throw new UnauthorizedAction('No tienes permisos para editar esta categoría');
		}

		// Validar unicidad del nombre si se modifica
		if (request.name && request.name !== category.name) {
			if (!this.categoryRepository.existsByName) {
				throw new Error('existsByName no implementado');
			}
			const exists = await this.categoryRepository.existsByName(request.name);
			if (exists) {
				throw new CategoryAlreadyExists('Ya existe una categoría con ese nombre');
			}
		}

		// Actualizar campos
		const updatedCategory = {
			...category,
			name: request.name ?? category.name,
			slug: request.slug ?? category.slug,
			updatedAt: new Date()
		};

		// No implementar lógica de persistencia aquí

		return updatedCategory;
	}
}