import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';
import { hashSecret } from '../src/common/crypto';
import { PrismaClient } from '../src/generated/prisma/client';
import { isClientUri } from '../src/modules/clients/dto/is-client-uris.decorator';
import { OauthResponseType } from '../src/modules/oauth/oauth.constants';

const clientUri = z.string().refine(isClientUri);

const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    CLIENT_ID: z.string().min(1),
    CLIENT_NAME: z.string().min(1),
    CLIENT_SECRET: z.string().min(32),
    CLIENT_REDIRECT_URI: clientUri,
    CLIENT_POST_LOGOUT_REDIRECT_URI: clientUri.optional(),
  })
  .parse(process.env);

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });

async function main() {
  // Managed in `/admin/clients` afterwards, so an existing one is kept.
  const { count } = await prisma.oauthClient.createMany({
    data: {
      id: env.CLIENT_ID,
      name: env.CLIENT_NAME,
      secretHash: hashSecret(env.CLIENT_SECRET),
      redirectUris: [env.CLIENT_REDIRECT_URI],
      postLogoutRedirectUris: env.CLIENT_POST_LOGOUT_REDIRECT_URI ? [env.CLIENT_POST_LOGOUT_REDIRECT_URI] : [],
      responseType: OauthResponseType.CODE,
    },
    skipDuplicates: true,
  });
  console.log(`${count ? 'Registered' : 'Keeping'} the client ${env.CLIENT_ID}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
