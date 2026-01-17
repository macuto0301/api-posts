import { DeleteCategoryUseCase } from '../src/application/use-cases/DeleteCategoryUseCase';
import { CategoryNotFound } from '../src/domain/errors/CategoryNotFound';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { CategoryInUse } from '../src/domain/errors/CategoryInUse';
import { DeleteCategoryRequestDTO } from '../src/application/dto/request/DeleteCategoryRequestDTO';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';
import { PostRepository } from '../src/domain/ports/PostRepository';

describe('DeleteCategoryUseCase', () => {
  const categoriesData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() }
  ];
  const postsData = [
    { id: 1, title: 'Post A', categoryId: 1, authorId: 99, publishedAt: new Date(), createdAt: new Date(), updatedAt: new Date() }
  ];

  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => categoriesData.find(c => c.id === id) || null,
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: categoriesData, total: categoriesData.length }),
    existsByName: async (name: string) => categoriesData.some(c => c.name === name),
    delete: async (_id: number) => true
  };
  const authPolicy: AuthorizationPolicy = {
    canDeleteCategory: (user: any, category: any) => user.role === 'admin'
  };
  const postRepo: PostRepository = {
    create: async (post: any) => post,
    getById: async (_id: number) => null,
    list: async (params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => {
      const filtered = postsData.filter(p => params.categoryId && p.categoryId === params.categoryId);
      return { posts: filtered, total: filtered.length };
    }
  };

  const useCase = new DeleteCategoryUseCase(categoryRepo, authPolicy, postRepo);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  it('elimina la categoría exitosamente', async () => {
    // Sin posts asociados
    const postRepoEmpty: PostRepository = {
      create: async (post: any) => post,
      getById: async (_id: number) => null,
      list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
    };
    const useCaseEmpty = new DeleteCategoryUseCase(categoryRepo, authPolicy, postRepoEmpty);
    const req: DeleteCategoryRequestDTO = { id: 1 };
    const res = await useCaseEmpty.execute(req, adminUser);
    expect(res.success).toBe(true);
  });

  it('lanza error si la categoría no existe', async () => {
    const req: DeleteCategoryRequestDTO = { id: 999 };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(CategoryNotFound);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: DeleteCategoryRequestDTO = { id: 1 };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('lanza error si la categoría tiene posts asociados', async () => {
    const req: DeleteCategoryRequestDTO = { id: 1 };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(CategoryInUse);
  });
});
