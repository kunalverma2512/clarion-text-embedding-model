const METRIC_HINTS = {
  sts_spearman: 'How closely rankings agree with human judgment (0 to 1).',
  anisotropy: 'Average cosine between random pairs — lower gives more room.',
  alignment: 'Average squared distance between true matching pairs.',
  uniformity: 'How evenly unrelated sentences use the whole sphere.',
  'recall@1': 'How often the right passage ranks strictly #1.',
  'recall@5': 'How often the right passage lands in the top 5.',
  'recall@10': 'How often the right passage lands in the top 10.',
  'mrr@10': 'Rewards placing the right answer near the very top.',
  'ndcg@10': 'Log-discounted ranking quality across the top 10.',
};

export default function BeforeAfterTable({ rows = [] }) {
  return (
    <div className="overflow-x-auto rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
            <th className="pb-4 pr-4">Metric &amp; Plain Meaning</th>
            <th className="pb-4 pr-4">Goal</th>
            <th className="pb-4 pr-4 text-right">Pretrained Base</th>
            <th className="pb-4 pr-4 text-right">Clarion-E1 (768d)</th>
            <th className="pb-4 text-right">Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E2D5]">
          {rows.map((row) => {
            const isHigherBetter = row.better_direction === 'higher';
            const improved = isHigherBetter ? row.delta >= 0 : row.delta <= 0;
            const deltaText =
              row.delta > 0 ? `+${row.delta.toFixed(4)}` : row.delta.toFixed(4);

            return (
              <tr key={row.key} className="transition-colors hover:bg-white/60">
                <td className="py-4 pr-4">
                  <p className="font-semibold text-[#1A1915]">{row.label}</p>
                  {METRIC_HINTS[row.key] && (
                    <p className="mt-0.5 text-xs text-[#6B675C]">{METRIC_HINTS[row.key]}</p>
                  )}
                </td>
                <td className="py-4 pr-4 font-mono text-xs text-[#6B675C]">
                  {isHigherBetter ? 'Higher ↑' : 'Lower ↓'}
                </td>
                <td className="py-4 pr-4 text-right font-mono text-[#6B675C]">
                  {Number(row.baseline).toFixed(4)}
                </td>
                <td className="py-4 pr-4 text-right font-mono font-semibold text-[#9A6700]">
                  {Number(row.trained).toFixed(4)}
                </td>
                <td className="py-4 text-right">
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 font-mono text-xs font-semibold ${
                      improved
                        ? 'bg-[#F2C94C] text-[#1A1915]'
                        : 'bg-white text-[#6B675C]'
                    }`}
                  >
                    {deltaText}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
