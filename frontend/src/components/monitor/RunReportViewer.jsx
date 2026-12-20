export default function RunReportViewer({ detail }) {
  if (!detail) return null;

  const { telemetry = {}, config = {}, summary_report_md = '' } = detail;
  const device = telemetry.device || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-[22px] bg-[#F4F0E4] p-5">
          <span className="font-mono text-[11px] uppercase text-[#6B675C]">Device</span>
          <p className="mt-1 font-mono text-sm font-semibold text-[#1A1915]">
            {device.device_name || device.device_type || 'cpu'}
          </p>
        </div>
        <div className="rounded-[22px] bg-[#F4F0E4] p-5">
          <span className="font-mono text-[11px] uppercase text-[#6B675C]">Duration</span>
          <p className="mt-1 font-mono text-sm font-semibold text-[#9A6700]">
            {Number(telemetry.duration_sec ?? 0).toFixed(2)}s
          </p>
        </div>
        <div className="rounded-[22px] bg-[#F4F0E4] p-5">
          <span className="font-mono text-[11px] uppercase text-[#6B675C]">Peak RAM RSS</span>
          <p className="mt-1 font-mono text-sm font-semibold text-[#1A1915]">
            {Number(telemetry.peak_process_rss_mb ?? 0).toFixed(1)} MB
          </p>
        </div>
        <div className="rounded-[22px] bg-[#181715] p-5 text-white">
          <span className="font-mono text-[11px] uppercase text-white/60">
            Peak Accelerator
          </span>
          <p className="mt-1 font-mono text-sm font-semibold text-[#F2C94C]">
            {Number(telemetry.peak_accelerator_mb ?? 0).toFixed(1)} MB
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-[28px] bg-[#F4F0E4] p-6 lg:col-span-5">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
            Config Snapshot &amp; Stack
          </h4>
          <p className="mt-2 font-mono text-xs text-[#6B675C]">
            PyTorch {device.torch_version || '-'} · Transformers{' '}
            {device.transformers_version || '-'}
          </p>
          <pre className="mt-4 max-h-96 overflow-auto rounded-2xl bg-white p-4 font-mono text-xs leading-relaxed text-[#1A1915]">
            {JSON.stringify(config, null, 2)}
          </pre>
        </div>

        <div className="rounded-[28px] bg-[#F4F0E4] p-6 lg:col-span-7">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
            Archived Markdown Report (summary_report.md)
          </h4>
          <pre className="mt-4 max-h-[26rem] overflow-auto whitespace-pre-wrap rounded-2xl bg-white p-4 font-mono text-xs leading-relaxed text-[#1A1915]">
            {summary_report_md || 'No markdown report recorded for this run.'}
          </pre>
        </div>
      </div>
    </div>
  );
}
