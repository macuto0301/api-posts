// Use Case: DeleteCategoryUseCase
// Responsabilidad: Eliminar una categoría
// Inputs: DeleteCategoryRequestDTO
// Outputs: DeleteCategoryResponseDTO, errores de dominio
// Ports requeridos: CategoryRepository, AuthenticationPort, AuthorizationPolicy

import { DeleteCategoryRequestDTO } from '../dto/request/DeleteCategoryRequestDTO';
import { DeleteCategoryResponseDTO } from '../dto/response/DeleteCategoryResponseDTO';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { PostRepository } from '../../domain/ports/PostRepository';
import { CategoryNotFound } from '../../domain/errors/CategoryNotFound';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';
import { CategoryInUse } from '../../domain/errors/CategoryInUse';

export class DeleteCategoryUseCase {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly authorizationPolicy: AuthorizationPolicy,
    private readonly postRepository: PostRepository
  ) {}

  async execute(request: DeleteCategoryRequestDTO, user: { id: number; role: string; name: string }): Promise<DeleteCategoryResponseDTO> {
    // Validar existencia de la categoría
    const category = await this.categoryRepository.getById(request.id);
    if (!category) {
      throw new CategoryNotFound('Categoría no encontrada');
    }

    // Validar permisos
    if (!this.authorizationPolicy.canDeleteCategory || !this.authorizationPolicy.canDeleteCategory(user, category)) {
      throw new UnauthorizedAction('No tienes permisos para eliminar esta categoría');
    }

    // Validar integridad referencial (no permitir si hay posts asociados)
    const postsWithCategory = await this.postRepository.list({ categoryId: request.id, page: 1, pageSize: 1 });
    if (postsWithCategory.total > 0) {
      throw new CategoryInUse('No se puede eliminar la categoría porque tiene posts asociados');
    }

    // Eliminar la categoría
    if (!this.categoryRepository.delete) {
      throw new Error('Delete category no implementado');
    }

    await this.categoryRepository.delete(category.id);

    return { success: true };
  }
}