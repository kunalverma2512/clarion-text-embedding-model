import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';

export default function ShowcaseModeNotice({
  title = 'Live Inference Paused (Showcase Mode)',
  detail,
}) {
  return (
    <div className="rounded-[24px] bg-[#FEF9E7] p-6 text-[#1A1915]">
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2C94C] text-[#1A1915]">
          <Info size={16} />
        </span>
        <div className="text-sm leading-relaxed">
          <p className="font-semibold text-[#1A1915]">{title}</p>
          <p className="mt-1 text-[#3F3D36]">
            {detail ||
              'Start the FastAPI backend locally (`make api`) to run live encoding on your own sentences. Benchmarks, 2D Vector Space, all 9 Learning Chapters, and all 10 Run Reports stay completely open.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-5 font-mono text-xs font-semibold">
            <Link to="/benchmarks" className="text-[#9A6700] hover:underline">
              Explore Benchmarks →
            </Link>
            <Link to="/space" className="text-[#9A6700] hover:underline">
              View 2D Vector Space →
            </Link>
            <Link to="/docs" className="text-[#9A6700] hover:underline">
              Read 9-Chapter Guide →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
