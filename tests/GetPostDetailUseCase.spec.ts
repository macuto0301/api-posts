import { GetPostDetailUseCase } from '../src/application/use-cases/GetPostDetailUseCase';
import { PostNotFound } from '../src/domain/errors/PostNotFound';
import { GetPostDetailRequestDTO } from '../src/application/dto/request/GetPostDetailRequestDTO';
import { PostRepository } from '../src/domain/ports/PostRepository';
import { CategoryRepository } from '../src/domain/ports/CategoryRepository';
import { TagRepository } from '../src/domain/ports/TagRepository';

describe('GetPostDetailUseCase', () => {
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
    list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
  };
  const categoryRepo: CategoryRepository = {
    getById: async (id: number) => (id === 2 ? { id: 2, name: 'Life' } : null),
    list: async (_params?: { page?: number; pageSize?: number; categoryId?: number }) => ({ categories: [], total: 0 })
  };
  const tagRepo: TagRepository = {
    getById: async (id: number) => (id === 10 || id === 20 ? { id, name: `Tag${id}` } : null),
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: [], total: 0 }),
    existsByName: async (_name: string) => true
  };

  const useCase = new GetPostDetailUseCase(postRepo, categoryRepo, tagRepo);

  it('devuelve el detalle de un post existente', async () => {
    const req: GetPostDetailRequestDTO = { id: 1 };
    const res = await useCase.execute(req);
    expect(res.id).toBe(1);
    expect(res.title).toBe('Post A');
    expect(res.category.id).toBe(2);
    expect(res.tags.length).toBe(2);
  });

  it('lanza error si el post no existe', async () => {
    const req: GetPostDetailRequestDTO = { id: 999 };
    await expect(useCase.execute(req)).rejects.toThrow(PostNotFound);
  });

  it('devuelve tags vacíos si el post no tiene tags', async () => {
    const postRepoNoTags: PostRepository = {
      create: async (post: any) => post,
      getById: async (id: number) => (id === 2 ? { ...postData, id: 2, tags: [] } : null),
      list: async (_params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }) => ({ posts: [], total: 0 })
    };
    const useCaseNoTags = new GetPostDetailUseCase(postRepoNoTags, categoryRepo, tagRepo);
    const req: GetPostDetailRequestDTO = { id: 2 };
    const res = await useCaseNoTags.execute(req);
    expect(res.tags.length).toBe(0);
  });
});
