export const TIPO_ATENDIMENTO_OPTIONS = [
  { value: 'PRESENCIAL', label: 'Presencial' },
  { value: 'DOMICILIO', label: 'Em domicílio' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'HIBRIDO', label: 'Híbrido (Presencial + Online)' }
];

export function formatTipoAtendimento(tipo) {
  const found = TIPO_ATENDIMENTO_OPTIONS.find((opt) => opt.value === tipo);
  return found ? found.label : 'Presencial';
}

export function buildWhatsAppUrl(telefone, nomeNegocio) {
  const digits = String(telefone || '').replace(/\D/g, '');
  if (digits.length < 10) return null;

  const numeroComDdi =
    digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;

  const mensagem = `Olá! Vi o negócio ${nomeNegocio || ''} no Impulso Local e gostaria de mais informações.`;
  return `https://wa.me/${numeroComDdi}?text=${encodeURIComponent(mensagem)}`;
}

export function buildInstagramLink(instagram) {
  if (!instagram) return null;
  const clean = String(instagram)
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/^@+/, '');

  if (!/^[A-Za-z0-9._]{1,30}$/.test(clean)) return null;

  return {
    handle: `@${clean}`,
    url: `https://instagram.com/${clean}`
  };
}

export function sanitizeExternalUrl(rawUrl) {
  if (!rawUrl || !String(rawUrl).trim()) return null;
  try {
    const parsed = new URL(String(rawUrl).trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}
