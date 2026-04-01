import { Prisma } from '@prisma/client';

export type DeviceTableDevice = Prisma.DeviceGetPayload<{
  include: {
    agent: {
      select: {
        id: true;
        userId: true;
        user: {
          select: {
            id: true;
            name: true;
            username: true;
            email: true;
          };
        };
      };
    };
    payoutAccounts: true;
  };
}>;
