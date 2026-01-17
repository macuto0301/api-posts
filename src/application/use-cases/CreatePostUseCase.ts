import { CreatePostRequestDTO } from '../dto/request/CreatePostRequestDTO';
import { CreatePostResponseDTO, CategoryDTO, TagDTO, UserDTO } from '../dto/response/CreatePostResponseDTO';
import { Post } from '../../domain/entities/Post';
import { Slug } from '../../domain/value-objects/Slug';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { TagRepository } from '../../domain/ports/TagRepository';
import { PostRepository } from '../../domain/ports/PostRepository';
import { InvalidPostData } from '../../domain/errors/InvalidPostData';
import { CategoryNotFound } from '../../domain/errors/CategoryNotFound';
import { TagNotFound } from '../../domain/errors/TagNotFound';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class CreatePostUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly tagRepository: TagRepository,
    private readonly authorizationPolicy: AuthorizationPolicy
  ) {}

  async execute(
    request: CreatePostRequestDTO,
    user: { id: number; role: string; name: string; email: string }
  ): Promise<CreatePostResponseDTO> {
    // Validar permisos
    if (!this.authorizationPolicy.canCreateTag || !this.authorizationPolicy.canCreateTag(user)) {
      throw new UnauthorizedAction('No tienes permisos para crear posts');
    }

    // Validar datos de entrada (title, content, categoryId)
    if (!request.title || !request.content || !request.categoryId) {
      throw new InvalidPostData('Datos obligatorios faltantes');
    }

    // Verificar existencia de categoría
    const category = await this.categoryRepository.getById(request.categoryId);
    if (!category) {
      throw new CategoryNotFound('Categoría no encontrada');
    }

    // Verificar existencia de tags (si aplica)
    let tags: TagDTO[] = [];
    if (request.tags && request.tags.length > 0) {
      // Obtener cada tag y validar que existan
      for (const tagId of request.tags) {
        const tag = await this.tagRepository.getById(tagId);
        if (!tag) {
          throw new TagNotFound('Uno o más tags no existen');
        }
        tags.push({ id: tag.id, name: tag.name });
      }
    }

    // Crear slug (Value Object)
    let slug: Slug;
    try {
      slug = new Slug(request.title.toLowerCase().replace(/\s+/g, '-'));
    } catch (e) {
      throw new InvalidPostData('Slug inválido');
    }

    // Crear entidad Post
    const post = new Post({
      id: 0,
      title: request.title,
      content: request.content,
      categoryId: request.categoryId,
      tags: request.tags || [],
      authorId: user.id,
      slug,
      publishedAt: request.publishedAt,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Persistir post en repositorio
    const savedPost = await this.postRepository.create!(post);

    // Construir DTO de respuesta
    const response: CreatePostResponseDTO = {
      id: savedPost.id,
      title: savedPost.title,
      content: savedPost.content,
      category: { id: category.id, name: category.name },
      tags,
      author: { id: user.id, name: user.name, email: user.email },
      publishedAt: savedPost.publishedAt,
      createdAt: savedPost.createdAt,
      updatedAt: savedPost.updatedAt
    };
    return response;
  }
}