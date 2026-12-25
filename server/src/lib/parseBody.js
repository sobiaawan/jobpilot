import { UserError } from "./userError.js";

// Checks a request body. If something is wrong, the user sees the first problem.
export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {});
  if (!result.success) throw new UserError(400, result.error.issues[0].message);
  return result.data;
}
