import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins/bearer";
import { emailOTP } from "better-auth/plugins/email-otp";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { hash, verify } from "@node-rs/argon2";
import { getDb } from "./db/index.js";
import { Resend } from "resend";

const resend = new Resend(process.env["RESEND_API_KEY"]);

export const auth = betterAuth({
  database: drizzleAdapter(getDb(), { provider: "pg" }),
  secret: process.env["BETTER_AUTH_SECRET"],
  baseURL: process.env["BASE_URL"] || "http://localhost:3001",
  basePath: "/api/auth",
  trustedOrigins: [
    "https://getclause.ru",
    "https://app.getclause.ru",
    ...(process.env["NODE_ENV"] !== "production" ? [
      "http://localhost:3001",
      "https://localhost:5173",
      "http://localhost:5173",
    ] : []),
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: hashed, password }) => verify(hashed, password),
    },
    // Сброс пароля через emailOTP plugin (OTP, не ссылка)
  },

  session: {
    expiresIn: 60 * 60 * 24 * 14, // 14 дней
    updateAge: 60 * 60 * 24, // обновлять каждые 24 часа
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "yandex"],
    },
  },

  user: {
    additionalFields: {
      newsletterConsent: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
    },
  },

  socialProviders: {
    google: {
      clientId: process.env["GOOGLE_CLIENT_ID"]!,
      clientSecret: process.env["GOOGLE_CLIENT_SECRET"]!,
    },
  },

  plugins: [
    bearer(),
    emailOTP({
      otpLength: 6,
      expiresIn: 600, // 10 минут
      sendVerificationOnSignUp: true,
      overrideDefaultEmailVerification: true,
      sendVerificationOTP: async ({ email, otp, type }) => {
        const subjects: Record<string, string> = {
          "email-verification": "Код подтверждения — Clause",
          "forget-password": "Сброс пароля — Clause",
          "sign-in": "Код входа — Clause",
        };
        await resend.emails.send({
          from: "Clause <noreply@getclause.ru>",
          to: email,
          subject: subjects[type] || "Код — Clause",
          html: `<p>Ваш код: <strong>${otp}</strong></p><p>Код действителен 10 минут.</p>`,
        });
      },
    }),
    genericOAuth({
      config: [
        {
          providerId: "yandex",
          clientId: process.env["YANDEX_CLIENT_ID"]!,
          clientSecret: process.env["YANDEX_CLIENT_SECRET"]!,
          authorizationUrl: "https://oauth.yandex.ru/authorize",
          tokenUrl: "https://oauth.yandex.ru/token",
          scopes: ["login:email", "login:info", "login:avatar"],
          getUserInfo: async (token) => {
            const res = await fetch("https://login.yandex.ru/info?format=json", {
              headers: { Authorization: `OAuth ${token.accessToken}` },
            });
            const data = (await res.json()) as {
              id: string;
              default_email: string;
              display_name?: string;
              real_name?: string;
              default_avatar_id?: string;
            };
            return {
              id: data.id,
              email: data.default_email,
              name: data.display_name || data.real_name || "",
              image: data.default_avatar_id
                ? `https://avatars.yandex.net/get-yapic/${data.default_avatar_id}/islands-200`
                : undefined,
              emailVerified: true,
            };
          },
        },
      ],
    }),
  ],
});
