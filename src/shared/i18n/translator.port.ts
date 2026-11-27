import type { MessageKey } from './message-catalog.js';

export const TRANSLATOR = Symbol('TRANSLATOR');

export interface Translator {
  translate(key: MessageKey, locale: string, params?: Record<string, string | number>): string;
}
