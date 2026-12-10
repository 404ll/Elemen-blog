import Image from "next/image";

// Use the actual vendor artwork. Provenance is recorded in public/brand/SOURCES.md.
export default function BrandIcon({ name, size = 18 }: { name: "claude" | "codex"; size?: number }) {
  if (name === "claude") {
    return <Image src="/brand/claude.svg" alt="" aria-hidden="true" width={size} height={size} className="shrink-0" />;
  }

  return (
    <span aria-hidden="true" className="inline-flex shrink-0">
      <Image src="/brand/codex-light.png" alt="" width={size} height={size} className="dark:hidden!" />
      <Image src="/brand/codex-dark.png" alt="" width={size} height={size} className="hidden! dark:block!" />
    </span>
  );
}

export function articleBrand(title: string) {
  if (/\bclaude\b/i.test(title)) return "claude" as const;
  if (/\bcodex\b/i.test(title)) return "codex" as const;
  return null;
}
