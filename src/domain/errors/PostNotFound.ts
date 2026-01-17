// Error de dominio: PostNotFound
export class PostNotFound extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PostNotFound';
  }
}
