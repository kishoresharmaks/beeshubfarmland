import { permanentRedirect } from 'next/navigation';

interface Props {
  searchParams?: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
}

export const dynamic = 'force-dynamic';

export default async function SingaporeShopRedirectPage({ searchParams }: Props) {
  const resolved = searchParams ? await Promise.resolve(searchParams) : {};
  const qs = new URLSearchParams();

  for (const [key, value] of Object.entries(resolved)) {
    if (Array.isArray(value)) {
      for (const v of value) {
        if (v) qs.append(key, v);
      }
    } else if (typeof value === 'string' && value.length > 0) {
      qs.set(key, value);
    }
  }

  const query = qs.toString();
  permanentRedirect(query ? `/sg?${query}` : '/sg');
}
