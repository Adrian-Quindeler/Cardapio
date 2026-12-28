import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import * as schema from "../../drizzle/schema/auth";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.user,
      account: schema.account,
      session: schema.session,
      verification: schema.verification,
      rateLimit: schema.rateLimit,
    },
  }),

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  // Em produção, só a origem de BETTER_AUTH_URL é aceita.
  trustedOrigins:
    process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          "https://*.ngrok-free.app",
          "https://*.ngrok-free.dev",
        ]
      : [],

  // Guardado no banco: em serverless, a memória não é compartilhada entre instâncias.
  rateLimit: {
    storage: "database",
  },

  disabledPaths: ["/is-username-available"],

  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "admin",
        input: false,
      },
      status: {
        type: "string",
        required: true,
        defaultValue: "active",
        input: false,
      },
    },
  },

  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const [row] = await db
            .select({ status: schema.user.status })
            .from(schema.user)
            .where(eq(schema.user.id, session.userId))
            .limit(1);

          if (row?.status === "inactive") {
            throw new APIError("FORBIDDEN", {
              message: "Usuário inativo",
            });
          }

          return { data: session };
        },
      },
    },
  },

  plugins: [username(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
