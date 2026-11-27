import { MediaKind } from '../../../common/constants/media-kind.js';
import { toPublicUser, type PublicUser } from '../../auth/application/auth.mapper.js';
import type { User } from '../../auth/domain/user.js';
import type { MediaAssetRepository } from '../../media/domain/media-asset.js';

export async function toAccountProfile(
  user: User,
  media: MediaAssetRepository,
): Promise<PublicUser> {
  if (!user.photoMediaId) {
    return toPublicUser(user, null);
  }

  const asset = await media.findById(user.photoMediaId);
  if (!asset || asset.ownerUserId !== user.id || asset.kind !== MediaKind.Image) {
    return toPublicUser(user, null);
  }

  return toPublicUser(user, asset.url);
}
