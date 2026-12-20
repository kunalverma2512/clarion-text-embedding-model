export default function FormulaBlock({ expression, terms = [], note }) {
  return (
    <div className="my-8 rounded-[24px] bg-[#F4F0E4] p-6 sm:p-7">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A6700]">
        Mathematical Definition
      </p>
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white px-5 py-4 font-mono text-sm font-medium text-[#1A1915] shadow-[0_1px_4px_rgba(26,25,21,0.03)]">
        {expression}
      </div>
      {terms.length > 0 && (
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#3F3D36]">
          {terms.map((term, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9A404]" />
              <span>{term}</span>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-3 text-xs leading-relaxed text-[#6B675C]">{note}</p>}
    </div>
  );
}
