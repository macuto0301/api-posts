// Error de dominio: TagAlreadyExists
export class TagAlreadyExists extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TagAlreadyExists';
  }
}
