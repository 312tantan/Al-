import Link from 'next/link';

type Crumb = { label: string; href?: string };

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="text-sm text-gray-500 mb-6" aria-label="面包屑">
      {items.map((it, i) => (
        <span key={`${it.label}-${i}`}>
          {i > 0 && <span className="mx-2 text-gray-300">/</span>}
          {it.href ? (
            <Link href={it.href} className="text-aqua-600 hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-gray-800 font-medium">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
