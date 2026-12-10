/**
 * Banca după IBAN-ul românesc: caracterele 5–8 sunt codul băncii
 * (ex. RO49 BTRL … → Banca Transilvania). Fără apeluri externe.
 */
const BANCI: Record<string, string> = {
  BTRL: 'Banca Transilvania',
  RNCB: 'Banca Comercială Română (BCR)',
  BRDE: 'BRD - Groupe Société Générale',
  INGB: 'ING Bank',
  RZBR: 'Raiffeisen Bank',
  RZBL: 'Raiffeisen Bank',
  CECE: 'CEC Bank',
  BACX: 'UniCredit Bank',
  OTPV: 'OTP Bank',
  PIRB: 'First Bank',
  BREL: 'Libra Internet Bank',
  CARP: 'Patria Bank',
  EGNA: 'Vista Bank',
  MIND: 'ProCredit Bank',
  BPOS: 'Banca Românească',
  BUCU: 'Alpha Bank',
  CRCO: 'Banca Centrală Cooperatistă CREDITCOOP',
  EXIM: 'EximBank',
  FNNB: 'Credit Europe Bank',
  GBNR: 'Garanti BBVA',
  TREZ: 'Trezoreria Statului',
  UGBI: 'Garanti BBVA',
  WBAN: 'Intesa Sanpaolo Bank',
  BITR: 'BCR Banca pentru Locuințe',
  DAFB: 'Banca Comercială Feroviara',
  NBOR: 'Banca Națională a României',
  REVO: 'Revolut Bank',
  BLOM: 'Banque BLOM',
  TBIB: 'TBI Bank',
  PORL: 'Porsche Bank',
  CITI: 'Citibank Europe',
  ROIN: 'Salt Bank',
};

export function bancaDinIban(raw: string): string {
  const iban = String(raw || '')
    .replace(/\s+/g, '')
    .toUpperCase();
  if (!/^RO\d{2}[A-Z]{4}/.test(iban)) return '';
  return BANCI[iban.slice(4, 8)] || '';
}
