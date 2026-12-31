import { HttpException, HttpStatus } from '@nestjs/common';

export class TooManyRequestsException extends HttpException {
  constructor() {
    super({}, HttpStatus.TOO_MANY_REQUESTS);
  }
}
