import { UpdateTagUseCase } from '../src/application/use-cases/UpdateTagUseCase';
import { TagNotFound } from '../src/domain/errors/TagNotFound';
import { TagAlreadyExists } from '../src/domain/errors/TagAlreadyExists';
import { UnauthorizedAction } from '../src/domain/errors/UnauthorizedAction';
import { TagRepository } from '../src/domain/ports/TagRepository';
import { AuthorizationPolicy } from '../src/domain/ports/AuthorizationPolicy';
import { UpdateTagRequestDTO } from '../src/application/dto/request/UpdateTagRequestDTO';

describe('UpdateTagUseCase', () => {
  const tagsData = [
    { id: 1, name: 'Tech', slug: 'tech', description: 'Tecnología', createdAt: new Date(), updatedAt: new Date() },
    { id: 2, name: 'Dev', slug: 'dev', description: 'Desarrollo', createdAt: new Date(), updatedAt: new Date() }
  ];
  let tags = [...tagsData];

  const tagRepo: TagRepository = {
    list: async (_params?: { page?: number; pageSize?: number; tagId?: number }) => ({ tags, total: tags.length }),
    getById: async (id: number) => tags.find(t => t.id === id) || null,
    existsByName: async (name: string) => tags.some(t => t.name === name),
    update: async (tag: any) => {
      const idx = tags.findIndex(t => t.id === tag.id);
      if (idx !== -1) tags[idx] = tag;
      return tag;
    }
  };
  const authPolicy: AuthorizationPolicy = {
    canUpdateTag: (user: any, tag: any) => user.role === 'admin'
  };
  const useCase = new UpdateTagUseCase(tagRepo, authPolicy);
  const adminUser = { id: 99, role: 'admin', name: 'Alice' };
  const normalUser = { id: 2, role: 'user', name: 'Bob' };

  beforeEach(() => {
    tags = [...tagsData];
  });

  it('actualiza el tag exitosamente', async () => {
    const req: UpdateTagRequestDTO = { id: 1, name: 'TechX', slug: 'techx' };
    const res = await useCase.execute(req, adminUser);
    expect(res.name).toBe('TechX');
    expect(res.slug).toBe('techx');
    expect(res.id).toBe(1);
    expect(res.updatedAt).toBeInstanceOf(Date);
  });

  it('lanza error si el tag no existe', async () => {
    const req: UpdateTagRequestDTO = { id: 999, name: 'NoTag' };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(TagNotFound);
  });

  it('lanza error si el nombre ya existe', async () => {
    const req: UpdateTagRequestDTO = { id: 1, name: 'Dev' };
    await expect(useCase.execute(req, adminUser)).rejects.toThrow(TagAlreadyExists);
  });

  it('lanza error si el usuario no tiene permisos', async () => {
    const req: UpdateTagRequestDTO = { id: 1, name: 'TechX' };
    await expect(useCase.execute(req, normalUser)).rejects.toThrow(UnauthorizedAction);
  });
});
