function isEmail(value) {
  return typeof value === 'string' && value.includes('@');
}

export function getUserDisplayName(user, fallback = 'User') {
  const name = (user?.name || '').trim();
  if (name && !isEmail(name)) return name;

  const identifier = name || (user?.emailOrMobile || user?.email || '').trim();
  if (!isEmail(identifier)) return fallback;

  const localPart = identifier.split('@')[0].replace(/[._+-]+/g, ' ').trim();
  if (!localPart) return fallback;

  return localPart
    .split(/\s+/)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`)
    .join(' ');
}

export function getUserContact(user) {
  const contact = [user?.phone, user?.mobile, user?.contact, user?.emailOrMobile]
    .find((value) => typeof value === 'string' && value.trim() && !isEmail(value.trim()));
  return contact ? contact.trim() : '';
}
