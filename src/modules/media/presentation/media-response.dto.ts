import { ApiProperty } from '@nestjs/swagger';
import { MediaKind } from '../../../common/constants/media-kind.js';

export class MediaAssetDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: MediaKind.Image, enum: Object.values(MediaKind) })
  kind!: string;

  @ApiProperty({ example: 'image/jpeg' })
  mimeType!: string;

  @ApiProperty({ example: 245678 })
  sizeBytes!: number;

  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/image/upload/v1/baol-service/photo.jpg',
  })
  url!: string;

  @ApiProperty({ example: 1280, nullable: true })
  width!: number | null;

  @ApiProperty({ example: 720, nullable: true })
  height!: number | null;

  @ApiProperty({ example: null, nullable: true })
  durationSeconds!: number | null;

  @ApiProperty({ example: '2026-11-27T00:00:00.000Z' })
  createdAt!: Date;
}

export class MediaAssetEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: MediaAssetDto })
  data!: MediaAssetDto;

  @ApiProperty({ example: 'Média téléversé.' })
  message?: string;
}

export class MediaListDto {
  @ApiProperty({ type: [MediaAssetDto] })
  items!: MediaAssetDto[];
}

export class MediaListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: MediaListDto })
  data!: MediaListDto;

  @ApiProperty({ example: 'Médias récupérés.' })
  message?: string;
}

export class UploadSignatureResponseDto {
  @ApiProperty({ example: 'your-cloud-name' })
  cloudName!: string;

  @ApiProperty({ example: 'your-api-key' })
  apiKey!: string;

  @ApiProperty({ example: 1732665600 })
  timestamp!: number;

  @ApiProperty({ example: 'baol-service' })
  folder!: string;

  @ApiProperty({ example: 'abcdef123456' })
  signature!: string;

  @ApiProperty({ example: MediaKind.Image, enum: Object.values(MediaKind) })
  resourceType!: string;
}

export class UploadSignatureEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: UploadSignatureResponseDto })
  data!: UploadSignatureResponseDto;

  @ApiProperty({ example: 'Signature d’upload générée.' })
  message?: string;
}

export class MediaDeletedDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: true })
  deleted!: true;
}

export class MediaDeletedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: MediaDeletedDto })
  data!: MediaDeletedDto;

  @ApiProperty({ example: 'Média supprimé.' })
  message?: string;
}
