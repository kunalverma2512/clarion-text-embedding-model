export default function RunLedgerTable({ runs = [], selectedRunId, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          All Logged Runs ({runs.length})
        </h3>
        <span className="font-mono text-xs text-[#6B675C]">
          Click any run to inspect its curves &amp; telemetry
        </span>
      </div>

      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
            <th className="pb-3 pr-4">Run ID</th>
            <th className="pb-3 pr-4">Stage</th>
            <th className="pb-3 pr-4">Device</th>
            <th className="pb-3 pr-4 text-right">Duration</th>
            <th className="pb-3 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E2D5]">
          {runs.map((run) => {
            const selected = run.run_id === selectedRunId;
            return (
              <tr
                key={run.run_id}
                onClick={() => onSelect(run.run_id)}
                className={`cursor-pointer transition-colors ${
                  selected ? 'bg-white' : 'hover:bg-white/60'
                }`}
              >
                <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#9A6700]">
                  {run.run_id}
                </td>
                <td className="py-3.5 pr-4 font-medium text-[#1A1915]">{run.stage}</td>
                <td className="py-3.5 pr-4 font-mono text-xs text-[#6B675C]">
                  {run.device_type}
                </td>
                <td className="py-3.5 pr-4 text-right font-mono text-xs text-[#6B675C]">
                  {Number(run.duration_sec ?? 0).toFixed(2)}s
                </td>
                <td className="py-3.5 text-right">
                  <span
                    className={`rounded-full px-3 py-0.5 font-mono text-xs font-semibold ${
                      run.status === 'completed'
                        ? 'bg-[#F2C94C] text-[#1A1915]'
                        : 'bg-white text-[#6B675C]'
                    }`}
                  >
                    {run.status}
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
