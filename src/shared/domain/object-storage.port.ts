import type { MediaKind } from '../../common/constants/media-kind.js';

export const OBJECT_STORAGE = Symbol('OBJECT_STORAGE');

export interface UploadObjectInput {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  folder: string;
}

export interface StoredObject {
  key: string;
  url: string;
  bytes: number;
  format: string | null;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  resourceType: MediaKind;
}

export interface DirectUploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  resourceType: MediaKind;
}

export interface ObjectStorage {
  uploadImage(input: UploadObjectInput): Promise<StoredObject>;
  uploadVideo(input: UploadObjectInput): Promise<StoredObject>;
  delete(key: string, resourceType: MediaKind): Promise<void>;
  createUploadSignature(input: {
    folder: string;
    resourceType: MediaKind;
  }): Promise<DirectUploadSignature>;
}
