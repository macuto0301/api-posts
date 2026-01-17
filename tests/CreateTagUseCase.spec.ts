import { CreateTagUseCase } from '../src/application/use-cases/CreateTagUseCase';
import { TagAlreadyExists } from '../src/domain/errors/TagAlreadyExists';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';
import { CreateTagRequestDTO } from '../src/application/dto/request/CreateTagRequestDTO';

describe('CreateTagUseCase', () => {
  const tagsData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() }
  ];
  const tagRepo: TagRepository = {
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags: tagsData, total: tagsData.length }),
    getById: async (id: number) => tagsData.find(t => t.id === id) || null,
    existsByName: async (name: string) => tagsData.some(t => t.name === name),
    create: async (tag: any) => tag
  };
  const authPolicy: AuthorizationPolicy = {
    canCreateTag: (user: any) => user.role === 'admin'
  };
  const useCase = new CreateTagUseCase(tagRepo, authPolicy);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  it('crea el tag exitosamente', async () => {
    const req: CreateTagRequestDTO = { name: 'Dev', slug: 'dev', description: 'Desarrollo' };
    const res = await useCase.execute(req, adminUser);
    expect(res.name).toBe('Dev');
    expect(res.slug).toBe('dev');
    expect(res.description).toBe('Desarrollo');
    expect(res.id).toBeDefined();
    expect(res.createdAt).toBeInstanceOf(Date);
    expect(res.updatedAt).toBeInstanceOf(Date);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: CreateTagRequestDTO = { name: 'Dev', slug: 'dev' };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });

  it('lanza error si el nombre ya existe', async () => {
    const req: CreateTagRequestDTO = { name: 'Tech', slug: 'tech' };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(TagAlreadyExists);
  });
});
