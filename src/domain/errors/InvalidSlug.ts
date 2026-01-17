// Error de dominio: InvalidSlug
export class InvalidSlug extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidSlug';
  }
}
