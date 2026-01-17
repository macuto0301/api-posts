// Use Case: UpdateTagUseCase
// Responsabilidad: Editar una etiqueta
// Inputs: UpdateTagRequestDTO
// Outputs: UpdateTagResponseDTO, errores de dominio
// Ports requeridos: TagRepository, AuthenticationPort, AuthorizationPolicy

import { UpdateTagRequestDTO } from '../dto/request/UpdateTagRequestDTO';
import { UpdateTagResponseDTO } from '../dto/response/UpdateTagResponseDTO';
import { TagRepository } from '../../domain/ports/TagRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { TagNotFound } from '../../domain/errors/TagNotFound';
import { TagAlreadyExists } from '../../domain/errors/TagAlreadyExists';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class UpdateTagUseCase {
  constructor(
    private readonly tagRepository: TagRepository,
    private readonly authorizationPolicy: AuthorizationPolicy
  ) {}

  async execute(request: UpdateTagRequestDTO, user: { id: number; role: string; name: string }): Promise<UpdateTagResponseDTO> {
    // Validar existencia
    const tag = await this.tagRepository.getById(request.id);
    if (!tag) {
      throw new TagNotFound('Tag no encontrado');
    }
    // Validar permisos
    if (!this.authorizationPolicy.canUpdateTag || !this.authorizationPolicy.canUpdateTag(user, tag)) {
      throw new UnauthorizedAction('No tienes permisos para actualizar este tag');
    }
    // Validar unicidad si se modifica el nombre
    if (request.name && request.name !== tag.name) {
      if (await this.tagRepository.existsByName(request.name)) {
        throw new TagAlreadyExists('Ya existe un tag con ese nombre');
      }
    }
    // Actualización parcial
    const updatedTag = {
      ...tag,
      name: request.name ?? tag.name,
      slug: request.slug ?? tag.slug,
      description: request.description ?? tag.description,
      updatedAt: new Date()
    };
    // await this.tagRepository.update(updatedTag);
    return updatedTag;
  }
}