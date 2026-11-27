export const DocumentSide = {
  Front: 'FRONT',
  Back: 'BACK',
} as const;

export type DocumentSide = (typeof DocumentSide)[keyof typeof DocumentSide];

export const DOCUMENT_SIDES = Object.values(DocumentSide);

export function isDocumentSide(value: string): value is DocumentSide {
  return DOCUMENT_SIDES.some((side) => side === value);
}
