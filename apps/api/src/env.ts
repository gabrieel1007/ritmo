const DATABASE_URL = process.env.DATABASE_URL

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL não definida')
}

export const env = {
  DATABASE_URL,
  PORT: Number(process.env.PORT ?? 3333),
}
