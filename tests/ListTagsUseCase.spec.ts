import { ListTagsUseCase } from '../src/application/use-cases/ListTagsUseCase';
import { InvalidPagination } from '../src/domain/errors/InvalidPagination';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { ListTagsRequestDTO } from '../src/application/dto/request/ListTagsRequestDTO';

describe('ListTagsUseCase', () => {
  const tagsData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() },
    { id: 2, name: 'Dev', slug: 'dev', description: 'Desarrollo', createdAt: new Date(), updatedAt: new Date() }
  ];

  const tagRepo: TagRepository = {
    list: async (params: { page?: number; pageSize?: number; tagId?: number }) => {
      const page = params.page ?? 1;
      const pageSize = params.pageSize ?? 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paged = tagsData.slice(start, end);
      return { tags: paged, total: tagsData.length };
    },
    getById: async (id: number) => tagsData.find(t => t.id === id) || null,
    existsByName: async (name: string) => tagsData.some(t => t.name === name)
  };

  it('devuelve listado vacío', async () => {
    const emptyRepo: TagRepository = {
      list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: [], total: 0 }),
      getById: async (_id: number) => null,
      existsByName: async (_name: string) => false
    };
    const useCase = new ListTagsUseCase(emptyRepo);
    const req: ListTagsRequestDTO = { page: 1, pageSize: 10 };
    const res = await useCase.execute(req);
    expect(res.tags).toEqual([]);
    expect(res.total).toBe(0);
    expect(res.page).toBe(1);
    expect(res.pageSize).toBe(10);
  });

  it('devuelve listado con tags', async () => {
    const useCase = new ListTagsUseCase(tagRepo);
    const req: ListTagsRequestDTO = { page: 1, pageSize: 10 };
    const res = await useCase.execute(req);
    expect(res.tags.length).toBe(2);
    expect(res.total).toBe(2);
    expect(res.tags[0].name).toBe('Tech');
    expect(res.tags[1].name).toBe('Dev');
  });

  it('lanza error si la paginación es inválida', async () => {
    const useCase = new ListTagsUseCase(tagRepo);
    await expect(useCase.execute({ page: 0, pageSize: 10 })).rejects.toThrow(InvalidPagination);
    await expect(useCase.execute({ page: 1, pageSize: 0 })).rejects.toThrow(InvalidPagination);
    await expect(useCase.execute({ page: 1, pageSize: 101 })).rejects.toThrow(InvalidPagination);
  });
});
