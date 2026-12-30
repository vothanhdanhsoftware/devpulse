import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEFAULT_ADMIN = {
  email: 'admin@devpulse.dev',
  password: 'DevPulse@123',
  fullName: 'DevPulse Admin',
  workspaceName: 'DevPulse Workspace',
  workspaceSlug: 'devpulse-workspace',
} as const;

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

  const user = await prisma.user.upsert({
    where: { email: DEFAULT_ADMIN.email },
    update: {
      fullName: DEFAULT_ADMIN.fullName,
      isActive: true,
    },
    create: {
      email: DEFAULT_ADMIN.email,
      passwordHash,
      fullName: DEFAULT_ADMIN.fullName,
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: DEFAULT_ADMIN.workspaceSlug },
    update: {
      name: DEFAULT_ADMIN.workspaceName,
    },
    create: {
      name: DEFAULT_ADMIN.workspaceName,
      slug: DEFAULT_ADMIN.workspaceSlug,
    },
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user.id,
      },
    },
    update: {
      role: 'OWNER',
    },
    create: {
      workspaceId: workspace.id,
      userId: user.id,
      role: 'OWNER',
    },
  });

  // eslint-disable-next-line no-console
  console.log(
    `Seeded account: ${DEFAULT_ADMIN.email} / ${DEFAULT_ADMIN.password} (Workspace: ${workspace.name})`,
  );
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
