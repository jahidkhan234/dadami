'use server';

import {
  Channel,
  MobileBankingType,
  PayoutAccountApprovalStatus,
  Prisma,
  TransactionStatus,
  TransactionType,
  UserRole
} from '@prisma/client';
import { auth } from 'auth';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';

const DEVICE_ACTIVATION_WINDOW_HOURS = 24;

const PROVIDER_TYPE_MAP: Record<any, MobileBankingType[]> = {
  [Channel.BKASH]: [
    MobileBankingType.PERSONAL,
    MobileBankingType.AGENT,
    MobileBankingType.MERCHANT
  ],
  [Channel.NAGAD]: [
    MobileBankingType.PERSONAL,
    MobileBankingType.AGENT,
    MobileBankingType.MERCHANT
  ],
  [Channel.ROCKET]: [MobileBankingType.PERSONAL, MobileBankingType.AGENT],
  [Channel.UPAY]: [MobileBankingType.PERSONAL, MobileBankingType.AGENT]
};

const PROVIDER_TYPE_SEQUENCE = Object.entries(PROVIDER_TYPE_MAP).flatMap(
  ([provider, types]) =>
    types.map((mobileBankingType) => ({
      provider: provider as Channel,
      mobileBankingType
    }))
);

export type MobileBankingTypeSettingDto = {
  id: string;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  bonusPercent: number;
  maxDepositAmount: number | null;
  isEnabled: boolean;
  displayPriority: number;
};

export type ProviderTypeNumber = {
  id: string;
  accountLabel: string | null;
  accountNumber: string;
  accountName: string;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  approvalStatus: PayoutAccountApprovalStatus;
  isActive: boolean;
  isVerified: boolean;
  requiresDevice: boolean;
  lastUsedAt: Date | null;
  deviceName: string | null;
  agentName: string | null;
  agentId: string;
};

export type ProviderTypeNumberGroup = {
  provider: Channel;
  mobileBankingType: MobileBankingType;
  settings: MobileBankingTypeSettingDto;
  numbers: ProviderTypeNumber[];
};

async function ensureMobileBankingTypeSettings() {
  const settings = await prisma.mobileBankingTypeSetting.findMany({
    orderBy: [
      { displayPriority: 'asc' },
      { provider: 'asc' },
      { mobileBankingType: 'asc' }
    ]
  });

  const existingKeys = new Set(
    settings.map(
      (setting) => `${setting.provider}-${setting.mobileBankingType}`
    )
  );

  const missingPairs = PROVIDER_TYPE_SEQUENCE.filter(
    (pair) => !existingKeys.has(`${pair.provider}-${pair.mobileBankingType}`)
  );

  if (missingPairs.length > 0) {
    await prisma.mobileBankingTypeSetting.createMany({
      data: missingPairs.map((pair, index) => ({
        provider: pair.provider,
        mobileBankingType: pair.mobileBankingType,
        displayPriority: settings.length + index
      })),
      skipDuplicates: true
    });

    return prisma.mobileBankingTypeSetting.findMany({
      orderBy: [
        { displayPriority: 'asc' },
        { provider: 'asc' },
        { mobileBankingType: 'asc' }
      ]
    });
  }

  return settings;
}

function serializeMobileBankingTypeSetting(
  setting: Prisma.MobileBankingTypeSettingGetPayload<{}>
): MobileBankingTypeSettingDto {
  return {
    id: setting.id,
    provider: setting.provider,
    mobileBankingType: setting.mobileBankingType,
    bonusPercent: setting.bonusPercent,
    maxDepositAmount: setting.maxDepositAmount
      ? Number(setting.maxDepositAmount)
      : null,
    isEnabled: setting.isEnabled,
    displayPriority: setting.displayPriority
  };
}

function mapProviderTypeNumber(
  account: Prisma.AgentPayoutAccountGetPayload<{
    include: {
      device: { select: { name: true } };
      agent: {
        select: {
          id: true;
          fullName: true;
          user: { select: { name: true } };
        };
      };
    };
  }>
): ProviderTypeNumber {
  return {
    id: account.id,
    accountLabel: account.accountLabel,
    accountNumber: account.accountNumber,
    accountName: account.accountName,
    provider: account.provider,
    mobileBankingType: account.mobileBankingType,
    approvalStatus: account.approvalStatus,
    isActive: account.isActive,
    isVerified: account.isVerified,
    requiresDevice: account.requiresDevice,
    lastUsedAt: account.lastUsedAt,
    deviceName: account.device?.name ?? null,
    agentName: account.agent?.fullName ?? account.agent?.user?.name ?? null,
    agentId: account.agentId
  };
}

async function requireAdmin(adminId: string) {
  const admin = await prisma.user.findFirst({
    where: {
      id: adminId,
      role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
    },
    select: { id: true }
  });

  if (!admin) {
    throw new Error('Unauthorized: Admin access required');
  }

  return admin;
}

// Types
export type DeviceWithAccounts = {
  id: string;
  name: string;
  email: string;
  deviceName: string | null;
  deviceModel: string | null;
  deviceIp: string | null;
  deviceLocation: string | null;
  imei: string | null;
  macAddress: string | null;
  isActive: boolean;
  isOnline: boolean;
  activationKey: string | null;
  activationKeyExpiresAt: Date | null;
  tokenHash: string | null;
  lastSeen: Date | null;
  registeredAt: Date;
  totalSmsProcessed: number;
  notes: string | null;
  payoutAccounts: PayoutAccount[];
};

export type DeviceWithAccountsAndAgent = DeviceWithAccounts & {
  agent: {
    id: string;
    userId: string;
    user: {
      id: string;
      name: string;
      username: string;
      email: string;
    };
  } | null;
};

export type PayoutAccount = {
  id: string;
  accountLabel: string | null;
  accountNumber: string;
  accountName: string;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  approvalStatus: PayoutAccountApprovalStatus;
  isActive: boolean;
  isVerified: boolean;
  requiresDevice: boolean;
  verificationNotes: string | null;
  totalPayouts: number;
  totalAmountPaid: number;
  lastUsedAt: Date | null;
  deviceId: string | null;
  landingCount: number;
};

// Get agent ID from session
async function getAgentId() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error('Unauthorized');
  }

  const agentProfile = await prisma.agentProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true }
  });

  if (!agentProfile) {
    throw new Error('Agent profile not found');
  }

  return agentProfile.id;
}

// Get all devices with payout accounts for the current agent
export async function getAgentDevices() {
  try {
    const agentId = await getAgentId();

    const devices = await prisma.device.findMany({
      where: { agentId },
      include: {
        payoutAccounts: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                smsLogs: true
              }
            }
          }
        }
      },
      orderBy: { registeredAt: 'desc' }
    });

    const mappedDevices: DeviceWithAccounts[] = devices.map((device) => ({
      ...device,
      payoutAccounts: device.payoutAccounts.map((account) => ({
        ...account,
        landingCount: account._count?.smsLogs ?? 0
      }))
    }));

    return {
      success: true,
      devices: mappedDevices
    };
  } catch (error) {
    console.error('Get devices error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch devices',
      devices: []
    };
  }
}

// Create a new device
export async function createDevice(payload: { name: string; email: string }) {
  try {
    const { name, email } = payload;
    const agentId = await getAgentId();

    // Ensure uniqueness per email for this agent
    const existing = await prisma.device.findFirst({
      where: {
        agentId,
        OR: [{ email: email }, { name: name }]
      }
    });

    if (existing?.email === email) {
      return {
        success: false,
        error: 'A device with this email already exists'
      };
    }

    if (existing?.name === name) {
      return {
        success: false,
        error: 'A device with this nickname already exists'
      };
    }

    const device = await prisma.device.create({
      data: {
        agentId,
        name: name,
        email: email.toLowerCase(),
        activationKey: null,
        activationKeyExpiresAt: null,
        tokenHash: null,
        isOnline: false,
        isActive: false
      }
    });

    revalidatePath('/agent/payout-number');
    return {
      success: true,
      device: device as unknown as DeviceWithAccounts
    };
  } catch (error) {
    console.error('Create device error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0].message
      };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create device'
    };
  }
}

const createDeviceAdminSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  device_name: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  ip_address: z.string().optional().nullable(),
  imei: z.string().optional().nullable(),
  mac_address: z.string().optional().nullable(),
  agent_id: z.string().optional().nullable()
});

export type CreateDeviceAdminInput = z.infer<typeof createDeviceAdminSchema>;

export async function createDeviceAdmin(rawInput: CreateDeviceAdminInput) {
  const input = createDeviceAdminSchema.parse(rawInput);

  try {
    const activationKey = crypto.randomBytes(16).toString('hex');
    const placeholderTokenHash = crypto.randomBytes(32).toString('hex');

    const device = await prisma.device.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        deviceName: input.device_name || null,
        activationKey,
        tokenHash: placeholderTokenHash,
        deviceLocation: input.location || null,
        deviceIp: input.ip_address || null,
        imei: input.imei || null,
        macAddress: input.mac_address || null,
        agentId: input.agent_id || null
      }
    });

    revalidatePath('/dashboard/devices');

    return {
      success: true,
      device
    };
  } catch (error) {
    console.error('Create dashboard device error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'An unexpected error occurred'
    };
  }
}

interface CreatePayoutPayload {
  deviceId?: string;
  accountLabel?: string;
  accountNumber: string;
  accountName: string;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  requiresDevice: boolean;
}

export async function createPayoutAccount(payload: CreatePayoutPayload) {
  try {
    const agentId = await getAgentId();

    if (!agentId) {
      return { success: false, error: 'Agent not authenticated' };
    }
    const normalizedAccountNumber = payload.accountNumber.replace(/\s|-/g, '');

    // Check duplicate account number for same agent
    const existing = await prisma.agentPayoutAccount.findFirst({
      where: {
        agentId,
        accountNumber: normalizedAccountNumber,
        provider: payload.provider as Channel,
        mobileBankingType: payload.mobileBankingType as MobileBankingType
      }
    });
    console.log('existing', existing);
    if (existing) {
      return {
        success: false,
        error: 'This account number already exists under your profile'
      };
    }

    // Insert into DB
    const account = await prisma.agentPayoutAccount.create({
      data: {
        accountLabel: payload.accountLabel,
        accountNumber: normalizedAccountNumber,
        accountName: payload.accountName,
        provider: payload.provider,
        mobileBankingType: payload.mobileBankingType,
        requiresDevice: payload.requiresDevice,
        agentId,
        deviceId: payload.deviceId ?? null,
        approvalStatus: PayoutAccountApprovalStatus.PENDING
      }
    });

    // Refresh page
    revalidatePath('/agent/payout-number');

    return {
      success: true,
      account: { ...(account as unknown as PayoutAccount), landingCount: 0 }
    };
  } catch (error) {
    console.error('Create payout account error:', error);

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0]?.message || 'Invalid data format'
      };
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return {
        success: false,
        error: 'This account number already exists under your profile'
      };
    }

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to create payout account'
    };
  }
}

export async function deactivateAgentPayoutAccount(payload: {
  accountId: string;
  confirmationNumber: string;
}) {
  try {
    const agentId = await getAgentId();
    const normalizedInput = payload.confirmationNumber.replace(/\s|-/g, '');

    const account = await prisma.agentPayoutAccount.findFirst({
      where: {
        id: payload.accountId,
        agentId
      },
      select: {
        id: true,
        accountNumber: true,
        approvalStatus: true,
        isActive: true
      }
    });

    if (!account) {
      return { success: false, error: 'Payout number not found' };
    }

    // if (account.approvalStatus !== PayoutAccountApprovalStatus.APPROVED) {
    //   return {
    //     success: false,
    //     error: 'Admin approval required before deactivation'
    //   };
    // }

    if (!account.isActive) {
      return { success: false, error: 'Number is already inactive' };
    }

    if (normalizedInput !== account.accountNumber) {
      return {
        success: false,
        error: 'Number does not match. Please type the exact payout number.'
      };
    }

    await prisma.agentPayoutAccount.update({
      where: { id: payload.accountId },
      data: { isActive: false }
    });

    revalidatePath('/agent/payout-number');
    revalidatePath('/new-deposit');

    return { success: true };
  } catch (error) {
    console.error('Deactivate payout account error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to deactivate payout number'
    };
  }
}

// Update device status
// Admin: Get agent devices with accounts (for admin management)
export async function getAgentDevicesForAdmin(agentId: string) {
  try {
    // Verify agent exists
    const agent = await prisma.agentProfile.findUnique({
      where: { id: agentId },
      select: { id: true, userId: true }
    });

    if (!agent) {
      return {
        success: false,
        error: 'Agent not found',
        devices: []
      };
    }

    const devices = await prisma.device.findMany({
      where: { agentId },
      include: {
        payoutAccounts: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                smsLogs: true
              }
            }
          }
        }
      },
      orderBy: { registeredAt: 'desc' }
    });

    const mappedDevices: DeviceWithAccounts[] = devices.map((device) => ({
      ...device,
      payoutAccounts: device.payoutAccounts.map((account) => ({
        ...account,
        landingCount: account._count?.smsLogs ?? 0
      }))
    }));

    return {
      success: true,
      devices: mappedDevices
    };
  } catch (error) {
    console.error('Get devices for admin error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch devices',
      devices: []
    };
  }
}

// Admin: Update device status (bypasses agent ownership check)
export async function adminUpdateDeviceStatus(
  deviceId: string,
  isActive: boolean,
  adminId: string
) {
  try {
    const admin = await prisma.user.findFirst({
      where: {
        id: adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return {
        success: false,
        error: 'Unauthorized: Admin access required'
      };
    }

    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
        agent: {
          include: {
            user: {
              select: { id: true }
            }
          }
        }
      }
    });

    if (!device) {
      return {
        success: false,
        error: 'Device not found'
      };
    }

    await prisma.device.update({
      where: { id: deviceId },
      data: {
        isActive
      }
    });

    if (device.agent?.userId) {
      revalidatePath(`/dashboard/agents/${device.agent.userId}/devices`);
    }
    revalidatePath('/dashboard/agents');
    revalidatePath('/dashboard/devices');
    revalidatePath('/dashboard/agents/devices');
    return {
      success: true
    };
  } catch (error) {
    console.error('Admin update device status error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update device status'
    };
  }
}

export async function adminGenerateDeviceActivationKey(
  deviceId: string,
  adminId: string
) {
  try {
    const admin = await prisma.user.findFirst({
      where: {
        id: adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return {
        success: false,
        error: 'Unauthorized: Admin access required'
      };
    }

    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
        agent: {
          include: {
            user: { select: { id: true } }
          }
        }
      }
    });

    if (!device) {
      return {
        success: false,
        error: 'Device not found'
      };
    }

    if (device.isActive) {
      return {
        success: false,
        error: 'Device is already active'
      };
    }

    if (
      device.activationKey &&
      device.activationKeyExpiresAt &&
      device.activationKeyExpiresAt > new Date()
    ) {
      return {
        success: false,
        error: 'An activation key has already been generated and is still valid'
      };
    }

    const activationKey = crypto.randomBytes(16).toString('hex').toUpperCase();
    const activationKeyExpiresAt = new Date(
      Date.now() + DEVICE_ACTIVATION_WINDOW_HOURS * 60 * 60 * 1000
    );

    await prisma.device.update({
      where: { id: deviceId },
      data: {
        activationKey,
        activationKeyExpiresAt,
        tokenHash: null,
        isOnline: false
      }
    });

    if (device.agent?.userId) {
      revalidatePath(`/dashboard/agents/${device.agent.userId}/devices`);
    }
    revalidatePath('/agent/payout-number');
    revalidatePath('/dashboard/devices');
    revalidatePath('/dashboard/agents/devices');

    return {
      success: true,
      activationKey,
      activationKeyExpiresAt
    };
  } catch (error) {
    console.error('Admin generate activation key error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to generate activation key'
    };
  }
}

export async function adminDeleteDevice(deviceId: string, adminId: string) {
  try {
    const admin = await prisma.user.findFirst({
      where: {
        id: adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return {
        success: false,
        error: 'Unauthorized: Admin access required'
      };
    }

    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
        agent: {
          select: {
            id: true,
            userId: true
          }
        },
        payoutAccounts: {
          select: { id: true }
        }
      }
    });

    if (!device) {
      return {
        success: false,
        error: 'Device not found'
      };
    }

    await prisma.$transaction(async (tx) => {
      if (device.payoutAccounts.length > 0) {
        await tx.agentPayoutAccount.deleteMany({
          where: { deviceId }
        });
      }

      await tx.device.delete({
        where: { id: deviceId }
      });
    });

    if (device.agent?.userId) {
      revalidatePath(`/dashboard/agents/${device.agent.userId}/devices`);
    }
    revalidatePath('/dashboard/agents');
    revalidatePath('/dashboard/agents/devices');
    revalidatePath('/dashboard/devices');
    revalidatePath('/agent/payout-number');

    return {
      success: true
    };
  } catch (error) {
    console.error('Admin delete device error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete device'
    };
  }
}

// Admin: Get all devices and numbers from all agents
export async function getAllDevicesAndNumbers() {
  try {
    const devices = await prisma.device.findMany({
      include: {
        payoutAccounts: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                smsLogs: true
              }
            }
          }
        },
        agent: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: { registeredAt: 'desc' }
    });

    const mappedDevices: DeviceWithAccountsAndAgent[] = devices.map(
      (device) => ({
        ...device,
        payoutAccounts: device.payoutAccounts.map((account) => ({
          ...account,
          landingCount: account._count?.smsLogs ?? 0
        }))
      })
    );

    return {
      success: true,
      devices: mappedDevices
    };
  } catch (error) {
    console.error('Get all devices and numbers error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch devices and numbers',
      devices: []
    };
  }
}

const updateMobileBankingTypeSettingSchema = z.object({
  bonusPercent: z.number().min(0).max(100).optional(),
  maxDepositAmount: z.number().min(0).nullable().optional(),
  isEnabled: z.boolean().optional(),
  displayPriority: z.number().int().min(0).optional()
});

export async function getMobileBankingTypeSettings() {
  try {
    const settings = await ensureMobileBankingTypeSettings();
    return {
      success: true,
      settings: settings.map(serializeMobileBankingTypeSetting)
    };
  } catch (error) {
    console.error('Get mobile banking type settings error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to load mobile banking settings',
      settings: []
    };
  }
}

export async function adminUpdateMobileBankingTypeSetting(
  settingId: string,
  adminId: string,
  rawPayload: z.infer<typeof updateMobileBankingTypeSettingSchema>
) {
  try {
    await requireAdmin(adminId);
    const payload = updateMobileBankingTypeSettingSchema.parse(rawPayload);

    const updated = await prisma.mobileBankingTypeSetting.update({
      where: { id: settingId },
      data: {
        bonusPercent: payload.bonusPercent ?? undefined,
        isEnabled: payload.isEnabled ?? undefined,
        displayPriority: payload.displayPriority ?? undefined,
        maxDepositAmount:
          payload.maxDepositAmount === undefined
            ? undefined
            : payload.maxDepositAmount === null
              ? null
              : new Prisma.Decimal(payload.maxDepositAmount)
      }
    });

    revalidatePath('/dashboard/devices/numbers');
    revalidatePath('/new-deposit');

    return {
      success: true,
      settings: serializeMobileBankingTypeSetting(updated)
    };
  } catch (error) {
    console.error('Update mobile banking setting error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update mobile banking setting'
    };
  }
}

export async function getProviderTypeNumberGroups() {
  try {
    const [settings, accounts] = await Promise.all([
      ensureMobileBankingTypeSettings(),
      prisma.agentPayoutAccount.findMany({
        include: {
          device: { select: { name: true } },
          agent: {
            select: {
              id: true,
              fullName: true,
              user: {
                select: {
                  name: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    const mappedSettings = settings.map(serializeMobileBankingTypeSetting);

    const groups: ProviderTypeNumberGroup[] = mappedSettings.map((setting) => ({
      provider: setting.provider,
      mobileBankingType: setting.mobileBankingType,
      settings: setting,
      numbers: accounts
        .filter(
          (account) =>
            account.provider === setting.provider &&
            account.mobileBankingType === setting.mobileBankingType
        )
        .map(mapProviderTypeNumber)
    }));

    return {
      success: true,
      groups
    };
  } catch (error) {
    console.error('Get provider type number groups error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to load provider numbers',
      groups: []
    };
  }
}

export async function getDepositNumberGroups() {
  try {
    const enabledSettings = (await ensureMobileBankingTypeSettings())
      .map(serializeMobileBankingTypeSetting)
      .filter((setting) => setting.isEnabled);

    if (enabledSettings.length === 0) {
      return { success: true, groups: [] };
    }

    const providerFilter = Array.from(
      new Set(enabledSettings.map((setting) => setting.provider))
    );

    const accounts = await prisma.agentPayoutAccount.findMany({
      where: {
        provider: { in: providerFilter },
        isActive: true,
        approvalStatus: PayoutAccountApprovalStatus.APPROVED
      },
      include: {
        device: { select: { name: true } },
        agent: {
          select: {
            id: true,
            fullName: true,
            user: { select: { name: true } }
          }
        }
      },
      orderBy: [{ lastUsedAt: 'asc' }, { createdAt: 'asc' }]
    });

    // Filter out accounts that have reached daily max deposit limit for PERSONAL type
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filteredAccounts = await Promise.all(
      accounts.map(async (account) => {
        // Only check daily limit for PERSONAL type
        if (account.mobileBankingType === MobileBankingType.PERSONAL) {
          // Find the setting for this provider + mobileBankingType
          const setting = enabledSettings.find(
            (s) =>
              s.provider === account.provider &&
              s.mobileBankingType === account.mobileBankingType
          );

          if (setting?.maxDepositAmount) {
            // Calculate today's total deposits for this account number
            const todayPaid = await prisma.transaction.aggregate({
              where: {
                agentId: account.agentId,
                type: TransactionType.AGENT_PAYOUT,
                status: TransactionStatus.SUCCESS,
                metadata: {
                  path: ['accountNumber'],
                  equals: account.accountNumber
                },
                createdAt: { gte: today }
              },
              _sum: { amount: true }
            });

            const usedToday = todayPaid._sum.amount?.toNumber() ?? 0;
            const maxDepositAmount = setting.maxDepositAmount;

            // If account has reached or exceeded daily limit, exclude it
            if (usedToday >= maxDepositAmount) {
              return null;
            }
          }
        }

        return account;
      })
    );

    // Remove null entries (accounts that reached daily limit)
    const validAccounts = filteredAccounts.filter(
      (acc): acc is NonNullable<typeof acc> => acc !== null
    );

    const groups: ProviderTypeNumberGroup[] = enabledSettings.map(
      (setting) => ({
        provider: setting.provider,
        mobileBankingType: setting.mobileBankingType,
        settings: setting,
        numbers: validAccounts
          .filter(
            (account) =>
              account.provider === setting.provider &&
              account.mobileBankingType === setting.mobileBankingType
          )
          .map(mapProviderTypeNumber)
          .filter((account) => account.isVerified)
      })
    );

    return { success: true, groups };
  } catch (error) {
    console.error('Get deposit number groups error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to load deposit numbers',
      groups: []
    };
  }
}

export async function adminUpdatePayoutAccountStatus(
  accountId: string,
  isActive: boolean,
  adminId: string
) {
  try {
    await requireAdmin(adminId);

    await prisma.agentPayoutAccount.update({
      where: { id: accountId },
      data: { isActive }
    });

    revalidatePath('/dashboard/devices/numbers');
    revalidatePath('/new-deposit');

    return { success: true };
  } catch (error) {
    console.error('Admin update payout account status error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update payout account status'
    };
  }
}

export async function adminUpdatePayoutAccountVerification(
  accountId: string,
  isVerified: boolean,
  adminId: string
) {
  try {
    await requireAdmin(adminId);

    await prisma.agentPayoutAccount.update({
      where: { id: accountId },
      data: { isVerified }
    });

    revalidatePath('/dashboard/devices/numbers');
    revalidatePath('/new-deposit');

    return { success: true };
  } catch (error) {
    console.error('Admin update payout account verification error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update verification status'
    };
  }
}

// Legacy function for backward compatibility
export async function getPayoutAccounts(userId?: string) {
  try {
    const agentId = userId
      ? await prisma.agentProfile
          .findUnique({
            where: { userId },
            select: { id: true }
          })
          .then((p) => p?.id)
      : await getAgentId();

    if (!agentId) {
      return {
        success: false,
        error: 'Agent not found',
        payoutAccounts: []
      };
    }

    const accounts = await prisma.agentPayoutAccount.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            smsLogs: true
          }
        }
      }
    });

    return {
      success: true,
      payoutAccounts: accounts.map((account) => ({
        ...(account as unknown as Omit<PayoutAccount, 'landingCount'>),
        landingCount: account._count?.smsLogs ?? 0
      }))
    };
  } catch (error) {
    console.error('Get payout accounts error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch payout accounts',
      payoutAccounts: []
    };
  }
}
