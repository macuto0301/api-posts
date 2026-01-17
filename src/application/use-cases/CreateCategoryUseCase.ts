// Use Case: CreateCategoryUseCase
// Responsabilidad: Crear una nueva categoría
// Inputs: CreateCategoryRequestDTO
// Outputs: CreateCategoryResponseDTO, errores de dominio
// Ports requeridos: CategoryRepository, AuthenticationPort, AuthorizationPolicy

import { CreateCategoryRequestDTO } from '../dto/request/CreateCategoryRequestDTO';
import { CreateCategoryResponseDTO } from '../dto/response/CreateCategoryResponseDTO';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { CategoryAlreadyExists } from '../../domain/errors/CategoryAlreadyExists';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class CreateCategoryUseCase {
	constructor(
		private readonly categoryRepository: CategoryRepository,
		private readonly authorizationPolicy: AuthorizationPolicy
	) {}

	async execute(request: CreateCategoryRequestDTO, user: { id: number; role: string; name: string }): Promise<CreateCategoryResponseDTO> {
		// Validar permisos
		if (!this.authorizationPolicy.canCreateCategory || !this.authorizationPolicy.canCreateCategory(user)) {
			throw new UnauthorizedAction('No tienes permisos para crear categorías');
		}

		// Validar unicidad
		if (!this.categoryRepository.existsByName) {
			throw new Error('existsByName no implementado');
		}
		const exists = await this.categoryRepository.existsByName(request.name);
		if (exists) {
			throw new CategoryAlreadyExists('Ya existe una categoría con ese nombre');
		}

		// Simular creación (no implementar lógica de repositorio)
		const now = new Date();
		const category = {
			id: Math.floor(Math.random() * 10000),
			name: request.name,
			description: request.description ?? '',
			createdAt: now,
			updatedAt: now
		};

		return category;
	}
}