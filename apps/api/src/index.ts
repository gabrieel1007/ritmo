import { Elysia } from 'elysia'
import { env } from './env'

const app = new Elysia()
  .get('/health', () => ({ status: 'ok' }))
  .listen(env.PORT)

console.log(`API rodando em http://${app.server?.hostname}:${app.server?.port}`)
