import { parseEnv } from './env.js';
import { buildServer } from './server.js';

const env = parseEnv();
const server = buildServer(env);

async function start() {
  try {
    await server.listen({ port: env.PORT, host: env.HOST });
    server.log.info(`🚀 Server running on http://${env.HOST}:${env.PORT}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

start();
