// What the browser may know about a user. The password hash must never leave the server.
export const toPublicUser = ({ id, name, email, demoEndsAt }) => ({
  id,
  name,
  email,
  isDemo: demoEndsAt !== null,
});
