'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { protectEmails } from '@/lib/protect-emails';

type Props = {
  address: string;
  /** Full mailto: URL (with subject/body). Defaults to `mailto:<address>`. */
  href?: string;
  className?: string;
  /** Link content; defaults to the address itself. */
  children?: ReactNode;
};

/**
 * Mail link whose address never appears verbatim in the server HTML: the text is
 * split across nodes and the mailto: URL is attached after hydration. Edge proxies
 * that rewrite e-mail addresses therefore leave the markup untouched.
 */
export function EmailLink({ address, href, className, children }: Props) {
  const [target, setTarget] = useState<string>();
  useEffect(() => setTarget(href ?? `mailto:${address}`), [address, href]);
  return (
    <a href={target} className={className}>
      {children ?? protectEmails(address)}
    </a>
  );
}
