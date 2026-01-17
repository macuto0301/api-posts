import { UpdateCategoryUseCase } from '../src/application/use-cases/UpdateCategoryUseCase';
import { CategoryNotFound } from '../src/domain/errors/CategoryNotFound';
import { CategoryAlreadyExists } from '../src/domain/errors/CategoryAlreadyExists';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { UpdateCategoryRequestDTO } from '../src/application/dto/request/UpdateCategoryRequestDTO';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';

describe('UpdateCategoryUseCase', () => {
  const categoriesData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() },
    { id: 2, name: 'Life', slug: 'life', description: 'Estilo de vida', createdAt: new Date(), updatedAt: new Date() }
  ];

  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => categoriesData.find(c => c.id === id) || null,
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: categoriesData, total: categoriesData.length }),
    existsByName: async (name: string) => categoriesData.some(c => c.name === name)
  };
  const authPolicy: AuthorizationPolicy = {
    canUpdateCategory: (user: any, category: any) => user.role === 'admin'
  };

  const useCase = new UpdateCategoryUseCase(categoryRepo, authPolicy);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  it('actualiza la categoría exitosamente', async () => {
    const req: UpdateCategoryRequestDTO = { id: 1, name: 'Tech Updated' };
    const res = await useCase.execute(req, adminUser);
    expect(res.name).toBe('Tech Updated');
    expect(res.id).toBe(1);
  });

  it('lanza error si la categoría no existe', async () => {
    const req: UpdateCategoryRequestDTO = { id: 999, name: 'X' };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(CategoryNotFound);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: UpdateCategoryRequestDTO = { id: 1, name: 'X' };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('lanza error si el nombre está duplicado', async () => {
    const req: UpdateCategoryRequestDTO = { id: 1, name: 'Life' };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(CategoryAlreadyExists);
  });
});
