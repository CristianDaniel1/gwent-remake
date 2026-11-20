// Sample data: a "Demo" account (password "demo-password") with the premade decks.
//   pnpm --filter @gwent/server db:seed
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PREMADE_DECKS } from '@gwent/engine';
import { hash } from '@node-rs/argon2';
import { PrismaClient } from '../src/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

/** Password of the Demo account (local development only). */
const DEMO_PASSWORD = 'demo-password';

/** Creates the Demo account with the premade decks, unless it already exists. */
const main = async () => {
  const existing = await prisma.profile.findUnique({ where: { username: 'demo' } });
  if (existing) {
    console.log(`Demo account already exists (${existing.id}).`);
    return;
  }
  const passwordHash = await hash(DEMO_PASSWORD);
  const profile = await prisma.profile.create({
    data: {
      name: 'Demo',
      username: 'demo',
      passwordHash,
      decks: {
        create: PREMADE_DECKS.map((deck, index) => ({
          name: `Pronto ${index + 1}`,
          faction: deck.faction,
          leader: deck.leader,
          cards: deck.cards.map(([id, count]) => [id, count]),
        })),
      },
    },
  });
  console.log(`Demo account created (${profile.id}) with ${PREMADE_DECKS.length} decks.`);
};

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
