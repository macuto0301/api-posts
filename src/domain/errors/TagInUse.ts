// Error de dominio: TagInUse
export class TagInUse extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TagInUse';
  }
}
