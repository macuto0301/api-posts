// Error de dominio: TagNotFound
export class TagNotFound extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TagNotFound';
  }
}
