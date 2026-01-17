// DTO de Request para UpdatePostUseCase
// Inputs esperados:
// - id: number (requerido)
// - title: string (opcional)
// - content: string (opcional)
// - categoryId: number (opcional)
// - tags: number[] (opcional)
// - publishedAt: Date (opcional)

export interface UpdatePostRequestDTO {
  id: number;
  title?: string;
  content?: string;
  categoryId?: number;
  tags?: number[];
  publishedAt?: Date;
}
