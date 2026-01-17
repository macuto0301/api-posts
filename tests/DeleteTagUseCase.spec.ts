import { DeleteTagUseCase } from '../src/application/use-cases/DeleteTagUseCase';
import { TagNotFound } from '../src/domain/errors/TagNotFound';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { TagInUse } from '../src/domain/errors/TagInUse';
import { DeleteTagRequestDTO } from '../src/application/dto/request/DeleteTagRequestDTO';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';
import { PostRepository } from '../src/domain/ports/PostRepository';

describe('DeleteTagUseCase', () => {
  const tagsData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() }
  ];
  const postsData = [
    { id: 1, title: 'Post A', tagId: 1, authorId: 99, publishedAt: new Date(), createdAt: new Date(), updatedAt: new Date() }
  ];

  const tagRepo: TagRepository = {
    getById: async (id: number) => tagsData.find(t => t.id === id) || null,
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: tagsData, total: tagsData.length }),
    existsByName: async (name: string) => tagsData.some(t => t.name === name),
    delete: async (_id: number) => true
  };
  const authPolicy: AuthorizationPolicy = {
    canDeleteTag: (user: any, tag: any) => user.role === 'admin'
  };
  const postRepo: PostRepository = {
    create: async (post: any) => post,
    getById: async (_id: number) => null,
    list: async (params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => {
      const filtered = postsData.filter(p => params.tagId && p.tagId === params.tagId);
      return { posts: filtered, total: filtered.length };
    }
  };

  const useCase = new DeleteTagUseCase(tagRepo, authPolicy, postRepo);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  it('elimina el tag exitosamente', async () => {
    // Sin posts asociados
    const postRepoEmpty: PostRepository = {
      create: async (post: any) => post,
      getById: async (_id: number) => null,
      list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
    };
    const useCaseEmpty = new DeleteTagUseCase(tagRepo, authPolicy, postRepoEmpty);
    const req: DeleteTagRequestDTO = { id: 1 };
    const res = await useCaseEmpty.execute(req, adminUser);
    expect(res.success).toBe(true);
  });

  it('lanza error si el tag no existe', async () => {
    const req: DeleteTagRequestDTO = { id: 999 };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(TagNotFound);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: DeleteTagRequestDTO = { id: 1 };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('lanza error si el tag tiene posts asociados', async () => {
    const req: DeleteTagRequestDTO = { id: 1 };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(TagInUse);
  });
});
