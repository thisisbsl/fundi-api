import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ quiet: true });
config({ path: '.env.local', quiet: true });

export default defineConfig({
  schema: 'src/prisma/schema.prisma',
  datasource: {
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5432/fundi?schema=public',
  },
});
