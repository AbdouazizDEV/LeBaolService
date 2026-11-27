import { ApiProperty } from '@nestjs/swagger';

export class AppMetadataDto {
  @ApiProperty({ example: 'Le Baol Service' })
  name!: string;

  @ApiProperty({ example: 'development', enum: ['development', 'test', 'production'] })
  environment!: string;

  @ApiProperty({ example: 'v1' })
  apiVersion!: string;
}

export class AppMetadataEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: AppMetadataDto })
  data!: AppMetadataDto;
}
