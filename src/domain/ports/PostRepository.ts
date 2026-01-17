
export interface PostRepository {
	getById?(id: number): Promise<any | null>;
	list(params: { page?: number; pageSize?: number; categoryId?: number; tagId?: number }): Promise<{ posts: any[]; total: number }>;
	create?(post: any): Promise<any>;
	update?(post: any): Promise<any>;
	delete?(id: number): Promise<boolean>;
}