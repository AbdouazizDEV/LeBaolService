export const MediaKind = {
  Image: 'image',
  Video: 'video',
} as const;

export type MediaKind = (typeof MediaKind)[keyof typeof MediaKind];

export function isMediaKind(value: string): value is MediaKind {
  return Object.values(MediaKind).some((kind) => kind === value);
}
