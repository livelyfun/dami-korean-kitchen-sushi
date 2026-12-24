import { Pool, type PoolConfig } from "pg";
import { Signer } from "@aws-sdk/rds-signer";

type SqlTagFn = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<Record<string, any>[]>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;
};

declare global {
  var __damiPgPool: Pool | undefined;
}

function getPoolConfig(): PoolConfig {
  const host =
    process.env.DAMI_AWS_RDS_HOST?.trim() || process.env.AWS_RDS_HOST?.trim();
  const useIamAuth =
    (process.env.DAMI_AWS_RDS_IAM_AUTH ?? process.env.AWS_RDS_IAM_AUTH) !==
    "false";

  if (host && useIamAuth) {
    const port = Number(
      process.env.DAMI_AWS_RDS_PORT || process.env.AWS_RDS_PORT || 5432
    );
    const username =
      process.env.DAMI_AWS_RDS_USER?.trim() ||
      process.env.AWS_RDS_USER?.trim() ||
      "postgres";
    const database =
      process.env.DAMI_AWS_RDS_DATABASE?.trim() ||
      process.env.AWS_RDS_DATABASE?.trim() ||
      "postgres";
    const region =
      process.env.DAMI_AWS_REGION?.trim() ||
      process.env.AWS_REGION?.trim() ||
      "ap-south-1";
    const damiAccessKeyId = process.env.DAMI_AWS_ACCESS_KEY_ID?.trim();
    const damiSecretAccessKey = process.env.DAMI_AWS_SECRET_ACCESS_KEY?.trim();
    const envAccessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
    const envSecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
    const envSessionToken = process.env.AWS_SESSION_TOKEN?.trim();

    const credentials =
      damiAccessKeyId && damiSecretAccessKey
        ? {
            accessKeyId: damiAccessKeyId,
            secretAccessKey: damiSecretAccessKey,
          }
        : envAccessKeyId && envSecretAccessKey && !envSessionToken
          ? {
              accessKeyId: envAccessKeyId,
              secretAccessKey: envSecretAccessKey,
            }
          : undefined;

    const signer = new Signer({
      hostname: host,
      port,
      username,
      region,
      ...(credentials ? { credentials } : {}),
    });

    return {
      host,
      port,
      user: username,
      database,
      ssl: { rejectUnauthorized: false },
      password: () => signer.getAuthToken(),
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 30_000,
    };
  }

  const connectionString =
    process.env.DAMI_AWS_RDS_DATABASE_URL?.trim() ||
    process.env.AWS_RDS_DATABASE_URL?.trim() ||
    process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "AWS Aurora PostgreSQL configuration is missing. Set AWS_RDS_HOST (IAM auth) or AWS_RDS_DATABASE_URL."
    );
  }

  return {
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 30_000,
  };
}

function getPool(): Pool {
  if (!globalThis.__damiPgPool) {
    globalThis.__damiPgPool = new Pool(getPoolConfig());
  }
  return globalThis.__damiPgPool;
}

export function getSql(): SqlTagFn {
  const pool = getPool();

  const sql = async (
    strings: TemplateStringsArray,
    ...values: unknown[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<Record<string, any>[]> => {
    let text = strings[0];
    for (let i = 0; i < values.length; i++) {
      text += `$${i + 1}${strings[i + 1]}`;
    }
    const result = await pool.query(text, values);
    return result.rows;
  };

  sql.query = async (
    text: string,
    params?: unknown[]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<Record<string, any>[]> => {
    const result = await pool.query(text, params);
    return result.rows;
  };

  return sql;
}

export async function closePool(): Promise<void> {
  if (globalThis.__damiPgPool) {
    await globalThis.__damiPgPool.end();
    globalThis.__damiPgPool = undefined;
  }
}
