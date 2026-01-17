import { ListPostsUseCase } from '../src/application/use-cases/ListPostsUseCase';
import { InvalidPostData } from '../src/domain/errors/InvalidPostData';
import { ListPostsRequestDTO } from '../src/application/dto/request/ListPostsRequestDTO';
import { PostRepository } from '../src/domain/ports/PostRepository';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';

describe('ListPostsUseCase', () => {
  const postsData = [
    { id: 1, title: 'A', categoryId: 1, authorId: 10, publishedAt: new Date(), category: { id: 1, name: 'Tech' }, author: { id: 10, name: 'Author 1' } },
    { id: 2, title: 'B', categoryId: 2, authorId: 20, publishedAt: new Date(), category: { id: 2, name: 'Life' }, author: { id: 20, name: 'Author 2' } },
    { id: 3, title: 'C', categoryId: 1, authorId: 10, publishedAt: new Date(), category: { id: 1, name: 'Tech' }, author: { id: 10, name: 'Author 1' } }
  ];

  const postRepo: PostRepository = {
    create: async (post: any) => post,
    list: async (params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => {
      let filtered = postsData;
      if (params.categoryId) filtered = filtered.filter(p => p.categoryId === params.categoryId);
      const total = filtered.length;
      const page = params.page ?? 1;
      const pageSize = params.pageSize ?? 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      return { posts: filtered.slice(start, end), total };
    }
  };

  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => (id === 1 ? { id: 1, name: 'Tech' } : id === 2 ? { id: 2, name: 'Life' } : null),
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 })
  };

  const useCase = new ListPostsUseCase(postRepo, categoryRepo);

  it('devuelve listado vacío si no hay posts', async () => {
    const emptyPostRepo: PostRepository = {
      create: async (post: any) => post,
      list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
    };
    const emptyCategoryRepo: CategoryRepository = {
      getById: async (id: number) => null,
      list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 })
    };
    const emptyUseCase = new ListPostsUseCase(emptyPostRepo, emptyCategoryRepo);
    const req: ListPostsRequestDTO = {};
    const res = await emptyUseCase.execute(req);
    expect(res.posts.length).toBe(0);
    expect(res.total).toBe(0);
  });

  it('devuelve posts paginados', async () => {
    const req: ListPostsRequestDTO = { page: 1, pageSize: 2 };
    const res = await useCase.execute(req);
    expect(res.posts.length).toBe(2);
    expect(res.total).toBe(3);
    expect(res.page).toBe(1);
    expect(res.pageSize).toBe(2);
  });

  it('filtra por categoría', async () => {
    const req: ListPostsRequestDTO = { categoryId: 2 };
    const res = await useCase.execute(req);
    expect(res.posts.length).toBe(1);
    expect(res.posts[0].category.id).toBe(2);
  });

  it('devuelve listado vacío si la categoría no existe', async () => {
    const req: ListPostsRequestDTO = { categoryId: 999 };
    const res = await useCase.execute(req);
    expect(res.posts.length).toBe(0);
    expect(res.total).toBe(0);
  });

  it('lanza error si la paginación es inválida', async () => {
    const req: ListPostsRequestDTO = { page: 0, pageSize: 0 };
    await expect(useCase.execute(req)).rejects.toThrow(InvalidPostData);
  });
});
