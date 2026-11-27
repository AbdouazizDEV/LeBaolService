import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorBodyDto {
  @ApiProperty({ example: 'OTP_INVALID' })
  code!: string;

  @ApiProperty({ example: 'Le code de vérification est invalide.' })
  message!: string;

  @ApiProperty({ nullable: true, example: null })
  details!: unknown;
}

export class ApiErrorEnvelopeDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ type: ApiErrorBodyDto })
  error!: ApiErrorBodyDto;
}
