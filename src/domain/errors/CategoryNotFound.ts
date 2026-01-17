// Error de dominio: CategoryNotFound
export class CategoryNotFound extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CategoryNotFound';
  }
}
