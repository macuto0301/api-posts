import { DeletePostUseCase } from '../src/application/use-cases/DeletePostUseCase';
import { PostNotFound } from '../src/domain/errors/PostNotFound';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { DeletePostRequestDTO } from '../src/application/dto/request/DeletePostRequestDTO';
import { PostRepository } from '../src/domain/ports/PostRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';

describe('DeletePostUseCase', () => {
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
    delete: async (_id: number) => true
  };
  const authPolicy: AuthorizationPolicy = {
    canDeleteTag: (user: any, tag: any) => user.id === tag.authorId
  };

  const useCase = new DeletePostUseCase(postRepo, authPolicy);
  const validUser = { id: 99, role: 'user', name: 'Alice' };

  it('elimina el post exitosamente', async () => {
    const req: DeletePostRequestDTO = { id: 1 };
    const res = await useCase.execute(req, validUser);
    expect(res.success).toBe(true);
  });

  it('lanza error si el post no existe', async () => {
    const req: DeletePostRequestDTO = { id: 999 };
    await expect(useCase.execute(req, validUser)).rejects.toThrow(PostNotFound);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: DeletePostRequestDTO = { id: 1 };
    const noAuthUser = { id: 0, role: 'user', name: 'Bob' };
    await expect(useCase.execute(req, noAuthUser)).rejects.toThrow(UnauthorizedAction);
  });
});
