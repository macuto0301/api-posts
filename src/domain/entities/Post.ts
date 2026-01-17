// Entidad Post
// Responsabilidad: Representa una publicación en el sistema
// Invariantes: title y content no vacíos, categoryId válido, tags válidos, slug único (Value Object)
// Validaciones: Verificar datos obligatorios y formato
// Inputs: id, title, content, categoryId, tags, authorId, slug (Value Object), publishedAt, createdAt, updatedAt
// Outputs: Instancia de Post válida o error de dominio

import { Slug } from '../value-objects/Slug';

export class Post {
  readonly id: number;
  readonly title: string;
  readonly content: string;
  readonly categoryId: number;
  readonly tags: number[];
  readonly authorId: number;
  readonly slug: Slug;
  readonly publishedAt?: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(params: {
    id: number;
    title: string;
    content: string;
    categoryId: number;
    tags?: number[];
    authorId: number;
    slug: Slug;
    publishedAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    if (!params.title || params.title.trim() === "") {
      throw new Error('El título es obligatorio');
    }
    if (!params.content || params.content.trim() === "") {
      throw new Error('El contenido es obligatorio');
    }
    if (!params.categoryId) {
      throw new Error('La categoría es obligatoria');
    }
    this.id = params.id;
    this.title = params.title;
    this.content = params.content;
    this.categoryId = params.categoryId;
    this.tags = params.tags || [];
    this.authorId = params.authorId;
    this.slug = params.slug;
    this.publishedAt = params.publishedAt;
    this.createdAt = params.createdAt || new Date();
    this.updatedAt = params.updatedAt || new Date();
  }
}