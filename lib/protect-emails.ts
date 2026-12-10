/**
 * Splits text at every "@" into separate text nodes. React renders adjacent text
 * nodes with comment separators, so an address is readable on screen but is not a
 * contiguous string in the HTML (which keeps proxies from rewriting it).
 */
export function protectEmails(text: string): string[] {
  return text.split('@').flatMap((part, i) => (i === 0 ? [part] : ['@', part]));
}
