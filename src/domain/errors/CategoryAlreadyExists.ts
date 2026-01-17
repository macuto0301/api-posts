// Error de dominio: CategoryAlreadyExists
export class CategoryAlreadyExists extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CategoryAlreadyExists';
  }
}
