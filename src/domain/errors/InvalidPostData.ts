// Error de dominio: InvalidPostData
export class InvalidPostData extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPostData';
  }
}
