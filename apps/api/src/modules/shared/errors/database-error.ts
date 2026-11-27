const UNIQUE_VIOLATION = "23505";

type PostgresError = { code?: string; constraint_name?: string };

export const isUniqueViolation = (error: unknown, constraint: string) => {
  const candidates = [error, (error as { cause?: unknown } | null)?.cause];

  return candidates.some((candidate) => {
    const postgresError = candidate as PostgresError | null;
    return (
      postgresError?.code === UNIQUE_VIOLATION &&
      postgresError.constraint_name === constraint
    );
  });
};
