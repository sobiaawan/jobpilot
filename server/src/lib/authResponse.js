import { toPublicUser } from "./publicUser.js";
import { createToken } from "./token.js";

// What the browser gets after a login, a registration or the start of a demo
export function createAuthResponse(account) {
  const user = toPublicUser(account);
  return { token: createToken(user.id, { isDemo: user.isDemo }), user };
}
