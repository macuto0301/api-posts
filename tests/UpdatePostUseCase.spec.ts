import { UpdatePostUseCase } from '../src/application/use-cases/UpdatePostUseCase';
import { PostNotFound } from '../src/domain/errors/PostNotFound';
import { CategoryNotFound } from '../src/domain/errors/CategoryNotFound';
import { TagNotFound } from '../src/domain/errors/TagNotFound';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { UpdatePostRequestDTO } from '../src/application/dto/request/UpdatePostRequestDTO';
import { PostRepository } from '../src/domain/ports/PostRepository';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';

describe('UpdatePostUseCase', () => {
  const postData = {
    id: 1,
    title: 'Post A',
    content: 'Contenido',
    categoryId: 2,
    tags: [10, 20],
    authorId: 99,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const postRepo: PostRepository = {
    create: async (post: any) => post,
    getById: async (id: number) => (id === 1 ? postData : null),
    list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 }),
    update: async (post: any) => post
  };
  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => (id === 2 ? { id: 2, name: 'Life' } : null),
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 }),
  };
  const tagRepo: TagRepository = {
    getById: async (id: number) => (id === 10 || id === 20 ? { id, name: `Tag${id}` } : null),
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: [], total: 0 }),
    existsByName: async (_name: string) => true
  };
  const authPolicy: AuthorizationPolicy = {
    canUpdateTag: (user: any, tag: any) => user.id === tag.authorId
  };

  const useCase = new UpdatePostUseCase(postRepo, categoryRepo, tagRepo, authPolicy);
  const validUser = { id: 99, role: 'user', name: 'Alice' };

  it('actualiza el post exitosamente', async () => {
    const req: UpdatePostRequestDTO = { id: 1, title: 'Nuevo Título' };
    const res = await useCase.execute(req, validUser);
    expect(res.title).toBe('Nuevo Título');
    expect(res.id).toBe(1);
  });

  it('lanza error si el post no existe', async () => {
    const req: UpdatePostRequestDTO = { id: 999, title: 'X' };
    await expect(useCase.execute(req, validUser)).rejects.toThrow(PostNotFound);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: UpdatePostRequestDTO = { id: 1, title: 'X' };
    const noAuthUser = { id: 0, role: 'user', name: 'Bob' };
    await expect(useCase.execute(req, noAuthUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('lanza error si la categoría no existe', async () => {
    const req: UpdatePostRequestDTO = { id: 1, categoryId: 999 };
    await expect(useCase.execute(req, validUser)).rejects.toThrow(CategoryNotFound);
  });

  it('lanza error si algún tag no existe', async () => {
    const req: UpdatePostRequestDTO = { id: 1, tags: [10, 999] };
    await expect(useCase.execute(req, validUser)).rejects.toThrow(TagNotFound);
  });
});
