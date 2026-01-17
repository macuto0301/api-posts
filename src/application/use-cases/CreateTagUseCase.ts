// Use Case: CreateTagUseCase
// Responsabilidad: Crear una nueva etiqueta
// Inputs: CreateTagRequestDTO
// Outputs: CreateTagResponseDTO, errores de dominio
// Ports requeridos: TagRepository, AuthenticationPort, AuthorizationPolicy

import { CreateTagRequestDTO } from '../dto/request/CreateTagRequestDTO';
import { CreateTagResponseDTO } from '../dto/response/CreateTagResponseDTO';
import { TagRepository } from '../../domain/ports/TagRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { TagAlreadyExists } from '../../domain/errors/TagAlreadyExists';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class CreateTagUseCase {
  constructor(
    private readonly tagRepository: TagRepository,
    private readonly authorizationPolicy: AuthorizationPolicy
  ) {}

  async execute(request: CreateTagRequestDTO, user: { id: number; role: string; name: string }): Promise<CreateTagResponseDTO> {
    // Validar permisos
    if (!this.authorizationPolicy.canCreateTag || !this.authorizationPolicy.canCreateTag(user)) {
      throw new UnauthorizedAction('No tienes permisos para crear tags');
    }
    // Validar unicidad
    if (await this.tagRepository.existsByName(request.name)) {
      throw new TagAlreadyExists('Ya existe un tag con ese nombre');
    }
    // Simular creación
    const now = new Date();
    const newTag = {
      id: Math.floor(Math.random() * 10000),
      name: request.name,
      slug: request.slug,
      description: request.description,
      createdAt: now,
      updatedAt: now
    };
    // await this.tagRepository.create(newTag);
    return newTag;
  }
}