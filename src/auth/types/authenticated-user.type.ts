import { Role } from '@prisma/client';

export type AuthenticatedUser = {
  sub: string;
  role: Role;
  phone: string;
};
