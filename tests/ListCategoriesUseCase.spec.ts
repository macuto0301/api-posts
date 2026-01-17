import { ListCategoriesUseCase } from '../src/application/use-cases/ListCategoriesUseCase';
import { InvalidPostData } from '../src/domain/errors/InvalidPostData';
import { ListCategoriesRequestDTO } from '../src/application/dto/request/ListCategoriesRequestDTO';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';

describe('ListCategoriesUseCase', () => {
  const categoriesData = [
    { id: 1, name: 'Tech', description: 'Tecnología' },
    { id: 2, name: 'Life', description: 'Estilo de vida' }
  ];

  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => categoriesData.find(c => c.id === id) || null,
    list: async (params: { page?: number; pageSize?: number; categoryId?: number } = {}): Promise<{ categories: any[]; total: number }> => {
      const page = params.page ?? 1;
      const pageSize = params.pageSize ?? 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paged = categoriesData.slice(start, end);
      return { categories: paged, total: categoriesData.length };
    }
  };

  const useCase = new ListCategoriesUseCase(categoryRepo);

  it('devuelve listado vacío si no hay categorías', async () => {
    const emptyRepo: CategoryRepository = {
      getById: async (_id: number) => null,
      list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 })
    };
    const emptyUseCase = new ListCategoriesUseCase(emptyRepo);
    const req: ListCategoriesRequestDTO = {};
    const res = await emptyUseCase.execute(req);
    expect(res.categories.length).toBe(0);
    expect(res.total).toBe(0);
  });

  it('devuelve categorías paginadas', async () => {
    const req: ListCategoriesRequestDTO = { page: 1, pageSize: 1 };
    const res = await useCase.execute(req);
    expect(res.categories.length).toBe(1);
    expect(res.total).toBe(2);
    expect(res.page).toBe(1);
    expect(res.pageSize).toBe(1);
  });

  it('lanza error si la paginación es inválida', async () => {
    const req: ListCategoriesRequestDTO = { page: 0, pageSize: 0 };
    await expect(useCase.execute(req)).rejects.toThrow(InvalidPostData);
  });
});
