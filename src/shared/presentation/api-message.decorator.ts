import { SetMetadata } from '@nestjs/common';
import type { MessageKey } from '../i18n/message-catalog.js';

export const API_MESSAGE = 'api_message';

export const ApiMessage = (key: MessageKey) => SetMetadata(API_MESSAGE, key);
