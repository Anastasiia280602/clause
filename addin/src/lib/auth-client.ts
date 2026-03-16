import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { genericOAuthClient } from "better-auth/client/plugins";
import { API_BASE } from "../config";

export const authClient = createAuthClient({
  baseURL: API_BASE || undefined,
  plugins: [emailOTPClient(), genericOAuthClient()],
});
