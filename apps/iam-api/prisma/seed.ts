import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';
import { PASSWORD_MIN_LENGTH } from '../src/common/common.constants';
import { hashPassword } from '../src/common/crypto';
import { PrismaClient } from '../src/generated/prisma/client';
import { AccountRole } from '../src/modules/accounts/accounts.constants';
import { ACCOUNT_CLIENT_ID, OauthResponseType } from '../src/modules/oauth/oauth.constants';

const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    IAM_ISSUER: z.url(),
    SEED_ADMIN_EMAIL: z.email().toLowerCase(),
    SEED_ADMIN_PASSWORD: z.string().min(PASSWORD_MIN_LENGTH),
  })
  .parse(process.env);

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });

async function main() {
  // An existing admin keeps its password.
  const admin = await prisma.account.upsert({
    where: { email: env.SEED_ADMIN_EMAIL },
    update: {},
    create: {
      email: env.SEED_ADMIN_EMAIL,
      passwordHash: await hashPassword(env.SEED_ADMIN_PASSWORD),
      role: AccountRole.ADMIN,
    },
  });
  const accountClient = {
    id: ACCOUNT_CLIENT_ID,
    name: 'Account',
    secretHash: null,
    redirectUris: ['/account', '/admin/accounts', '/admin/clients'].map((path) => new URL(path, env.IAM_ISSUER).href),
    postLogoutRedirectUris: [],
    responseType: OauthResponseType.NONE,
  };
  await prisma.oauthClient.upsert({
    where: { id: ACCOUNT_CLIENT_ID },
    update: accountClient,
    create: accountClient,
  });

  console.log(`Seeded the account client and ${admin.email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
