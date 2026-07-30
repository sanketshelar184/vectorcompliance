const OWNER_EMAIL =
  (process.env.NEXT_PUBLIC_OWNER_EMAIL ?? "").trim().toLowerCase();

export function isExactOwnerEmail(email?: string | null) {
  if (!OWNER_EMAIL) {
    return false;
  }

  return email?.trim().toLowerCase() === OWNER_EMAIL;
}

export function getOwnerEmail() {
  return OWNER_EMAIL;
}
