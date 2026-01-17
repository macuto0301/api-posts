// DTO de Response para GetPostDetailUseCase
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

export interface GetPostDetailResponseDTO {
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
