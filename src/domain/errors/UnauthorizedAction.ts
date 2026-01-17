// Error de dominio: UnauthorizedAction
export class UnauthorizedAction extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedAction';
  }
}
