import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { MediaKind } from '../../../common/constants/media-kind.js';

export class UploadSignatureDto {
  @ApiProperty({ example: MediaKind.Image, enum: Object.values(MediaKind) })
  @IsIn(Object.values(MediaKind))
  resourceType!: MediaKind;
}
