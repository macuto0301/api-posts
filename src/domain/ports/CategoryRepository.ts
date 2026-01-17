
export interface CategoryRepository {
	getById(id: number): Promise<any | null>;
	existsAll?(ids: number[]): Promise<boolean>;
	list(params?: { page?: number; pageSize?: number; categoryId?: number }): Promise<{ categories: any[]; total: number }>;
	existsByName?(name: string): Promise<boolean>;
	create?(category: any): Promise<any>;
	update?(category: any): Promise<any>;
	delete?(id: number): Promise<boolean>;
}