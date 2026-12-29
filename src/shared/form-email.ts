export const EMAIL_MAX_LENGTH = 254;
export const HONEYPOT_MAX_LENGTH = 254;

const LOCAL_PART = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

/** Interseção dos formatos aceitos pelo formulário e pela API, com domínio completo. */
export function parseFormEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim();
  if (email.length > EMAIL_MAX_LENGTH) return null;
  const [local, domain, extra] = email.split('@');
  if (!domain || extra !== undefined || local.length > 64) return null;
  if (!local.split('.').every((part) => LOCAL_PART.test(part))) return null;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every((label) => DOMAIN_LABEL.test(label)) ? email : null;
}
