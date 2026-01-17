import { UpdatePostRequestDTO } from '../dto/request/UpdatePostRequestDTO';
import { UpdatePostResponseDTO } from '../dto/response/UpdatePostResponseDTO';
import { PostRepository } from '../../domain/ports/PostRepository';
import { CategoryRepository } from '../../domain/ports/CategoryRepository';
import { TagRepository } from '../../domain/ports/TagRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { Post } from '../../domain/entities/Post';
import { Slug } from '../../domain/value-objects/Slug';
import { PostNotFound } from '../../domain/errors/PostNotFound';
import { CategoryNotFound } from '../../domain/errors/CategoryNotFound';
import { TagNotFound } from '../../domain/errors/TagNotFound';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';
import { InvalidPostData } from '../../domain/errors/InvalidPostData';

export class UpdatePostUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly tagRepository: TagRepository,
    private readonly authorizationPolicy: AuthorizationPolicy
  ) {}

  async execute(
    request: UpdatePostRequestDTO,
    user: { id: number; role: string; name: string; email?: string }
  ): Promise<UpdatePostResponseDTO> {
    // Obtener post existente
    if (!this.postRepository.getById) {
      throw new Error('getById no implementado');
    }
    const existingPost = await this.postRepository.getById(request.id);
    if (!existingPost) {
      throw new PostNotFound('Post no encontrado');
    }

    // Verificar que solo el autor pueda actualizar su propio post
    if (existingPost.authorId !== user.id && user.role !== 'admin') {
      throw new UnauthorizedAction('No puedes actualizar posts de otros usuarios');
    }

    // Validar permisos (usa política si está disponible)
    if (this.authorizationPolicy.canUpdateTag && !this.authorizationPolicy.canUpdateTag(user, existingPost)) {
      throw new UnauthorizedAction('No tienes permisos para actualizar posts');
    }

    // Validar categoría si es proporcionada
    let category = existingPost.category;
    if (request.categoryId && request.categoryId !== existingPost.categoryId) {
      const newCategory = await this.categoryRepository.getById(request.categoryId);
      if (!newCategory) {
        throw new CategoryNotFound('Categoría no encontrada');
      }
      category = newCategory;
    }
    if (!category) {
      category = await this.categoryRepository.getById(existingPost.categoryId);
      if (!category) {
        throw new CategoryNotFound('Categoría no encontrada');
      }
    }

    // Validar tags si son proporcionados
    const tagIds = request.tags !== undefined ? request.tags : existingPost.tags || [];
    const tags = [] as any[];
    for (const tagId of tagIds) {
      const tag = await this.tagRepository.getById(tagId);
      if (!tag) {
        throw new TagNotFound('Uno o más tags no existen');
      }
      tags.push(tag);
    }

    // Crear slug si el título cambió
    let slug = existingPost.slug;
    if (request.title && request.title !== existingPost.title) {
      try {
        const sanitized = request.title
          .toLowerCase()
          .trim()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');
        slug = new Slug(sanitized);
      } catch (e) {
        throw new InvalidPostData('Slug inválido');
      }
    }

    // Crear entidad Post actualizada
    const updatedPost = new Post({
      id: existingPost.id,
      title: request.title || existingPost.title,
      content: request.content || existingPost.content,
      categoryId: request.categoryId || existingPost.categoryId,
      tags: request.tags || existingPost.tags || [],
      authorId: existingPost.authorId,
      slug,
      publishedAt: request.publishedAt !== undefined ? request.publishedAt : existingPost.publishedAt,
      createdAt: existingPost.createdAt,
      updatedAt: new Date()
    });

    // Persistir cambios
    if (!this.postRepository.update) {
      throw new Error('Update post no implementado');
    }
    await this.postRepository.update(updatedPost);

    // Construir DTO de respuesta
    const response: UpdatePostResponseDTO = {
      id: updatedPost.id,
      title: updatedPost.title,
      content: updatedPost.content,
      category: { id: category.id, name: category.name },
      tags: tags.map(t => ({ id: t.id, name: t.name })),
      author: { id: existingPost.authorId, name: existingPost.author?.name || 'Unknown' },
      publishedAt: updatedPost.publishedAt,
      createdAt: updatedPost.createdAt,
      updatedAt: updatedPost.updatedAt
    };

    return response;
  }
}