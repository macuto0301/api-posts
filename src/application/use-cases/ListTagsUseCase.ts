// Use Case: ListTagsUseCase
// Responsabilidad: Listar etiquetas
// Inputs: ListTagsRequestDTO
// Outputs: ListTagsResponseDTO, errores de dominio
// Ports requeridos: TagRepository

import { ListTagsRequestDTO } from '../dto/request/ListTagsRequestDTO';
import { ListTagsResponseDTO } from '../dto/response/ListTagsResponseDTO';
import { TagRepository } from '../../domain/ports/TagRepository';
import { InvalidPagination } from '../../domain/errors/InvalidPagination';

export class ListTagsUseCase {
  constructor(private readonly tagRepository: TagRepository) {}

  async execute(request: ListTagsRequestDTO): Promise<ListTagsResponseDTO> {
    const page = request.page ?? 1;
    const pageSize = request.pageSize ?? 10;
    if (page < 1 || pageSize < 1 || pageSize > 100) {
      throw new InvalidPagination('Parámetros de paginación inválidos');
    }
    const { tags, total } = await this.tagRepository.list({ page, pageSize });
    return { tags, total, page, pageSize };
  }
}