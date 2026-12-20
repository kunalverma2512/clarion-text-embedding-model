import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { STANDBY_MESSAGE } from '../../api/client';

export default function ShowcaseModeNotice({
  title = 'Live Model Inference · On-Demand Standby',
  detail,
}) {
  return (
    <div className="rounded-[24px] bg-[#FEF9E7] p-6 text-[#1A1915]">
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2C94C] text-[#1A1915]">
          <Info size={16} />
        </span>
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="font-semibold text-[#1A1915]">{title}</p>
            <span className="rounded-full bg-[#F4F0E4] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#9A6700]">
              v1_trained · 149M · Verified
            </span>
          </div>
          <p className="mt-1.5 text-[#3F3D36]">{detail || STANDBY_MESSAGE}</p>
          <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs font-semibold">
            <Link to="/benchmarks" className="text-[#9A6700] hover:underline">
              Explore Benchmarks →
            </Link>
            <Link to="/space" className="text-[#9A6700] hover:underline">
              2D Vector Space →
            </Link>
            <Link to="/runs" className="text-[#9A6700] hover:underline">
              10 Training Runs →
            </Link>
            <Link to="/connect" className="text-[#9A6700] hover:underline">
              Request a Live Walkthrough →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
