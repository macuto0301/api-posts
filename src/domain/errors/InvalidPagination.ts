// Error de dominio: InvalidPagination
export class InvalidPagination extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPagination';
  }
}
