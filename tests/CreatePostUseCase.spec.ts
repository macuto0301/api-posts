import { CreatePostUseCase } from '../src/application/use-cases/CreatePostUseCase';
import { InvalidPostData } from '../src/domain/errors/InvalidPostData';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { CategoryNotFound } from '../src/domain/errors/CategoryNotFound';
import { TagNotFound } from '../src/domain/errors/TagNotFound';
import { CreatePostRequestDTO } from '../src/application/dto/request/CreatePostRequestDTO';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { PostRepository } from '../src/domain/ports/PostRepository';

describe('CreatePostUseCase', () => {
  // Mocks de ports
  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => (id === 1 ? { id: 1, name: 'Tech' } : null),
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 })
  };
  const tagRepo: TagRepository = {
    getById: async (id: number) => (id === 10 || id === 20 ? { id, name: `Tag${id}` } : null),
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: [], total: 0 }),
    existsByName: async (_name: string) => true
  };
  const postRepo: PostRepository = {
    create: async (post: any) => post,
    getById: async (_id: number) => null,
    list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
  };
  const authPolicy: AuthorizationPolicy = {
    canCreateTag: (user: any) => !!user.id
  };

  const useCase = new CreatePostUseCase(postRepo, categoryRepo, tagRepo, authPolicy);

  const validUser = { id: 99, role: 'user', name: 'Alice', email: 'alice@example.com' };

  it('crea un post exitosamente', async () => {
    const request: CreatePostRequestDTO = {
      title: 'Nuevo Post',
      content: 'Contenido',
      categoryId: 1,
      tags: [10, 20]
    };
    const result = await useCase.execute(request, validUser);
    expect(result.title).toBe('Nuevo Post');
    expect(result.category.id).toBe(1);
    expect(result.tags.length).toBe(2);
    expect(result.author.id).toBe(99);
  });

  it('falla si la categoría no existe', async () => {
    const request: CreatePostRequestDTO = {
      title: 'Post',
      content: 'Contenido',
      categoryId: 999
    };
    await expect(useCase.execute(request, validUser)).rejects.toThrow(CategoryNotFound);
  });

  it('falla si algún tag no existe', async () => {
    const request: CreatePostRequestDTO = {
      title: 'Post',
      content: 'Contenido',
      categoryId: 1,
      tags: [10, 999]
    };
    await expect(useCase.execute(request, validUser)).rejects.toThrow(TagNotFound);
  });

  it('falla si el usuario no tiene permisos', async () => {
    const request: CreatePostRequestDTO = {
      title: 'Post',
      content: 'Contenido',
      categoryId: 1
    };
    const noAuthUser = { id: 0, role: 'user', name: 'Bob', email: 'bob@example.com' };
    await expect(useCase.execute(request, noAuthUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('falla si los datos son inválidos', async () => {
    const request: CreatePostRequestDTO = {
      title: '',
      content: '',
      categoryId: 1
    };
    await expect(useCase.execute(request, validUser)).rejects.toThrow(InvalidPostData);
  });
});