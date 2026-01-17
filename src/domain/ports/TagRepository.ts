
export interface TagRepository {
	getById(id: number): Promise<any | null>;
	existsByName(name: string): Promise<boolean>;
	list(params: { page?: number; pageSize?: number; tagId?: number }): Promise<{ tags: any[]; total: number }>;
	create?(tag: any): Promise<any>;
	update?(tag: any): Promise<any>;
	delete?(id: number): Promise<boolean>;
}