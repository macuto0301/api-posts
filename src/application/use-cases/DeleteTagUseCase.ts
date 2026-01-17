// Use Case: DeleteTagUseCase
// Responsabilidad: Eliminar una etiqueta
// Inputs: DeleteTagRequestDTO
// Outputs: DeleteTagResponseDTO, errores de dominio
// Ports requeridos: TagRepository, AuthenticationPort, AuthorizationPolicy

import { DeleteTagRequestDTO } from '../dto/request/DeleteTagRequestDTO';
import { DeleteTagResponseDTO } from '../dto/response/DeleteTagResponseDTO';
import { TagRepository } from '../../domain/ports/TagRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { PostRepository } from '../../domain/ports/PostRepository';
import { TagNotFound } from '../../domain/errors/TagNotFound';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';
import { TagInUse } from '../../domain/errors/TagInUse';

export class DeleteTagUseCase {
  constructor(
    private readonly tagRepository: TagRepository,
    private readonly authorizationPolicy: AuthorizationPolicy,
    private readonly postRepository: PostRepository
  ) {}

  async execute(request: DeleteTagRequestDTO, user: { id: number; role: string; name: string }): Promise<DeleteTagResponseDTO> {
    // Validar existencia del tag
    const tag = await this.tagRepository.getById(request.id);
    if (!tag) {
      throw new TagNotFound('Tag no encontrado');
    }
    // Validar permisos
    if (!this.authorizationPolicy.canDeleteTag || !this.authorizationPolicy.canDeleteTag(user, tag)) {
      throw new UnauthorizedAction('No tienes permisos para eliminar este tag');
    }
    // Validar integridad referencial (no permitir si hay posts asociados)
    const postsWithTag = await this.postRepository.list({ tagId: request.id, page: 1, pageSize: 1 });
    if (postsWithTag.total > 0) {
      throw new TagInUse('No se puede eliminar el tag porque tiene posts asociados');
    }
    // Eliminar el tag
    if (!this.tagRepository.delete) {
      throw new Error('Delete tag no implementado');
    }
    await this.tagRepository.delete(tag.id);
    return { success: true };
  }
}