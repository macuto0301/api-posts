import { CreateCategoryUseCase } from '../src/application/use-cases/CreateCategoryUseCase';
import { CategoryAlreadyExists } from '../src/domain/errors/CategoryAlreadyExists';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { CreateCategoryRequestDTO } from '../src/application/dto/request/CreateCategoryRequestDTO';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';

describe('CreateCategoryUseCase', () => {
  const categoriesData = [
    { id: 1, name: 'Tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() }
  ];

  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => categoriesData.find(c => c.id === id) || null,
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: categoriesData, total: categoriesData.length }),
    existsByName: async (name: string) => categoriesData.some(c => c.name === name)
  };
  const authPolicy: AuthorizationPolicy = {
    canCreateCategory: (user: any) => user.role === 'admin'
  };

  const useCase = new CreateCategoryUseCase(categoryRepo, authPolicy);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  it('crea una categoría exitosamente', async () => {
    const req: CreateCategoryRequestDTO = { name: 'Life', description: 'Estilo de vida', createdBy: 99 };
    const res = await useCase.execute(req, adminUser);
    expect(res.name).toBe('Life');
    expect(res.id).toBeDefined();
  });

  it('lanza error si la categoría ya existe', async () => {
    const req: CreateCategoryRequestDTO = { name: 'Tech', createdBy: 99 };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(CategoryAlreadyExists);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: CreateCategoryRequestDTO = { name: 'NewCat', createdBy: 99 };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });
});
