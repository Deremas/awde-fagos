type PgPoolConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl?: {
    rejectUnauthorized: boolean;
  };
};

export function createPgPoolConfig(
  connectionString: string,
  options?: {
    rejectUnauthorized?: boolean;
  },
): PgPoolConfig {
  const url = new URL(connectionString);

  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(options?.rejectUnauthorized === false
      ? {
          ssl: {
            rejectUnauthorized: false,
          },
        }
      : {}),
  };
}
