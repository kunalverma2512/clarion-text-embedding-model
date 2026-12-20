import { useEffect, useState } from 'react';
import SectionBand from '../components/common/SectionBand';
import SectionHeader from '../components/common/SectionHeader';
import RunLedgerTable from '../components/monitor/RunLedgerTable';
import TrainingCurvePanel from '../components/monitor/TrainingCurvePanel';
import RunReportViewer from '../components/monitor/RunReportViewer';
import { listRuns, getRunDetail } from '../api/client';

const PREFERRED_RUN = '20261217_075348_train_full_colab_a100';

export default function MonitorPage() {
  const [runs, setRuns] = useState([]);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    listRuns()
      .then((res) => {
        if (!active) return;
        const list = res.runs || [];
        setRuns(list);
        const preferred = list.find((r) => r.run_id === PREFERRED_RUN);
        if (preferred) {
          setSelectedRunId(preferred.run_id);
        } else if (list.length > 0) {
          setSelectedRunId(list[0].run_id);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRunId) return;
    let active = true;
    getRunDetail(selectedRunId)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [selectedRunId]);

  return (
    <div className="bg-[#FCFBF7]">
      <SectionBand tone="canvas" size="hero">
        <SectionHeader
          eyebrow="OPEN TRAINING LOGS"
          title="Every training step,"
          mutedSuffix="saved and open to inspect."
          lead="Follow the real timeline from Apple Silicon M4 sanity checks to full NVIDIA A100 training. Slide across either chart to read exact loss, cosine gap, and batch accuracy step by step."
        />
        {error && (
          <p className="mt-5 inline-block rounded-full bg-[#FEF9E7] px-5 py-2 font-mono text-xs text-[#9A6700]">
            {error} — Start FastAPI (`make api`) to load live monitoring runs.
          </p>
        )}
      </SectionBand>

      <SectionBand tone="canvas" size="compact">
        <div className="space-y-8">
          {detail && <TrainingCurvePanel metricsSeries={detail.metrics_series} />}
          {runs.length > 0 && (
            <RunLedgerTable
              runs={runs}
              selectedRunId={selectedRunId}
              onSelect={setSelectedRunId}
            />
          )}
          {detail && <RunReportViewer detail={detail} />}
        </div>
      </SectionBand>
    </div>
  );
}
