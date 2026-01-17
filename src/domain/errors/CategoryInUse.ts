// Error de dominio: CategoryInUse
export class CategoryInUse extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CategoryInUse';
  }
}
