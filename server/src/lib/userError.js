// An error with a message that is safe and helpful to show to the user
export class UserError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
