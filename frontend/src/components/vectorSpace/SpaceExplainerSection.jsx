export default function SpaceExplainerSection() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="rounded-[24px] bg-[#F4F0E4] p-7">
        <p className="font-mono text-xs font-semibold uppercase text-[#6B675C]">
          Linked Hover
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1915]">
          Follow one sentence across training
        </h3>
        <p className="mt-3 text-sm leading-[1.72] text-[#3F3D36]">
          Hover any point and every unrelated topic fades gently so you can trace how that single sentence settled next to its true neighbors.
        </p>
      </div>

      <div className="rounded-[24px] bg-[#F2C94C] p-7 text-[#1A1915]">
        <p className="font-mono text-xs font-semibold uppercase text-[#1A1915]/70">
          What Happened
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold">
          Topics found their own space
        </h3>
        <p className="mt-3 text-sm leading-[1.72] text-[#1A1915]/85">
          Contrastive training gives similar ideas room to gather while gently separating unrelated subjects across the unit hypersphere.
        </p>
      </div>

      <div className="rounded-[24px] bg-[#181715] p-7 text-white">
        <p className="font-mono text-xs font-semibold uppercase text-[#F2C94C]">
          The Math Behind It
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold">
          Honest, repeatable 2D axes
        </h3>
        <p className="mt-3 text-sm leading-[1.72] text-white/75">
          SVD projects both 768-dim spaces onto their two widest variance directions deterministically — same input, exact same map every time.
        </p>
      </div>
    </div>
  );
}
