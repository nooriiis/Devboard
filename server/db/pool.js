import process from "node:process";
import pg from "pg";
import {
  GetSecretValueCommand,
  SecretsManagerClient,
} from "@aws-sdk/client-secrets-manager";

const secretArn = process.env.DB_SECRET_ARN;
const secrets = secretArn ? new SecretsManagerClient({ maxAttempts: 1 }) : undefined;

const rdsOptions = secrets && {
  max: 2,
  connectionTimeoutMillis: 5000,
  ssl: { rejectUnauthorized: true },
  password: async () => {
    const secret = await secrets.send(
      new GetSecretValueCommand({ SecretId: secretArn }),
      { abortSignal: AbortSignal.timeout(3500) },
    );
    const { password } = JSON.parse(secret.SecretString);
    if (typeof password !== "string" || password.length === 0) {
      throw new Error("The RDS secret is missing a password.");
    }
    return password;
  },
};

export const pool = new pg.Pool(rdsOptions);
