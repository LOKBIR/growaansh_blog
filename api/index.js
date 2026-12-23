import { app, bootstrap } from '../server/index.js';

let ready = null;

export default async function handler(req, res) {
  if (!ready) {
    ready = bootstrap().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return app(req, res);
}
