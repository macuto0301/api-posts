
export interface AuthorizationPolicy {
	canCreateTag?(user: any): boolean;
	canUpdateTag?(user: any, tag: any): boolean;
	canDeleteTag?(user: any, tag: any): boolean;
	canCreateCategory?(user: any): boolean;
	canUpdateCategory?(user: any, category: any): boolean;
	canDeleteCategory?(user: any, category: any): boolean;
}