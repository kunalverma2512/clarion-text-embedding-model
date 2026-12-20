import { SITE_CONFIG } from '../../content/siteConfig';

export default function AuthorProfileCard() {
  const { author } = SITE_CONFIG;

  return (
    <div className="flex h-full flex-col justify-between rounded-[28px] bg-[#F4F0E4] p-8 sm:p-10">
      <div>
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1A1915] font-display text-lg font-semibold text-[#F2C94C]">
            KV
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A6700]">
              Built By
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
              {author.name}
            </h2>
          </div>
        </div>

        <p className="mt-6 text-base font-medium text-[#1A1915]">{author.role}</p>
        <p className="mt-1 text-sm text-[#6B675C]">
          {author.institution} · {author.batch}
        </p>

        <ul className="mt-7 space-y-3 text-sm leading-relaxed text-[#3F3D36]">
          {author.highlights.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C98A04]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 font-mono text-xs text-[#6B675C]">
        Clarion-E1 · ModernBERT-base · Pure PyTorch
      </p>
    </div>
  );
}
