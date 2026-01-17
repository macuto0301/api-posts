// DTO de Request para CreatePostUseCase
// Inputs esperados:
// - title: string (requerido)
// - content: string (requerido)
// - categoryId: number (requerido)
// - tags: number[] (opcional)
// - publishedAt: Date (opcional)

export interface CreatePostRequestDTO {
  title: string;
  content: string;
  categoryId: number;
  tags?: number[];
  publishedAt?: Date;
}