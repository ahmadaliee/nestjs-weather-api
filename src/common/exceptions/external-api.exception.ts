import { HttpException, HttpStatus } from '@nestjs/common';

export class ExternalApiException extends HttpException {
  constructor(
    public readonly provider: string,
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_GATEWAY,
  ) {
    super(
      {
        statusCode,
        error: 'External API Error',
        provider,
        message,
      },
      statusCode,
    );
  }
}
