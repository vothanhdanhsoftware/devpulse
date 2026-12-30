import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiKeyGuard,
  ok,
  telemetrySuccessTypes,
  ZodValidationPipe,
  type AuthenticatedRequest,
} from '@common';
import {
  ingestTelemetryBatchSchema,
  type IngestTelemetryBatchInput,
} from '@devpulse/shared-validation';
import { TelemetryService } from './telemetry.service';

@Controller('ingest')
@UseGuards(ApiKeyGuard)
export class IngestController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('batch')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestBatch(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(ingestTelemetryBatchSchema))
    body: IngestTelemetryBatchInput,
  ) {
    const result = await this.telemetryService.ingestBatch(req.apiKey!, body);
    return ok(result, telemetrySuccessTypes().TELEMETRY_ACCEPTED);
  }
}
