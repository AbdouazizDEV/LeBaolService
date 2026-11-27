import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppMetadataDto, AppMetadataEnvelopeDto } from './app.metadata.dto.js';
import { AppService } from './app.service.js';
import { Public } from './shared/presentation/public.decorator.js';

@ApiTags('Application')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: "Métadonnées publiques de l'API" })
  @ApiOkResponse({ type: AppMetadataEnvelopeDto })
  getMetadata(): AppMetadataDto {
    return this.appService.getMetadata();
  }
}
