import { Status } from '../../generated/prisma/enums';

export const ALLOWED_STATUS_MAP: Record<Status, Array<Status>> = {
  ACTIVE: ['PAUSED'],
  PAUSED: ['ACTIVE'],
  CANCELLED: ['ACTIVE', 'PAUSED'],
};
