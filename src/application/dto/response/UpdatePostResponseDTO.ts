// DTO de Response para UpdatePostUseCase
// Outputs esperados:
// - id: number
// - title: string
// - content: string
// - category: { id: number; name: string }
// - tags: { id: number; name: string }[]
// - author: { id: number; name: string }
// - publishedAt: Date
// - createdAt: Date
// - updatedAt: Date

export interface UpdatePostResponseDTO {
  id: number;
  title: string;
  content: string;
  category: { id: number; name: string };
  tags: { id: number; name: string }[];
  author: { id: number; name: string };
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
