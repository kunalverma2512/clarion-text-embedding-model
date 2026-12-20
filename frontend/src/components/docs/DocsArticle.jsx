import FormulaBlock from '../common/FormulaBlock';
import { BlurReveal } from '../common/MotionPrimitives';

export default function DocsArticle({ chapter }) {
  return (
    <article className="max-w-3xl">
      <div className="space-y-14">
        {chapter.sections.map((section, idx) => (
          <BlurReveal key={idx} as="section">
            <h2 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.02em] text-[#1A1915] sm:text-4xl">
              {section.heading}
            </h2>
            <div className="editorial-prose mt-5 text-base leading-[1.82] text-[#3F3D36]">
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>

            {section.inPlainWords && (
              <div className="mt-7 rounded-[24px] bg-[#FEF9E7] p-6 sm:p-7">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9A6700]">
                  In Plain Words
                </p>
                <p className="mt-2.5 text-sm leading-[1.75] text-[#3F3D36]">
                  {section.inPlainWords}
                </p>
              </div>
            )}

            {section.workedExample && (
              <div className="mt-7 rounded-[24px] bg-[#181715] p-6 text-white sm:p-7">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F2C94C]">
                  Worked Example · {section.workedExample.title}
                </p>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-[1.9] text-white/90 sm:text-sm">
                  {section.workedExample.lines.join('\n')}
                </pre>
              </div>
            )}

            {section.formula && (
              <FormulaBlock
                expression={section.formula.expression}
                terms={section.formula.terms}
              />
            )}

            {section.comparisonTable && (
              <div className="mt-7 overflow-x-auto rounded-[24px] bg-[#F4F0E4] p-5 sm:p-6">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
                      {section.comparisonTable.headers.map((head) => (
                        <th key={head} className="px-3 py-2.5">
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white">
                    {section.comparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="text-[#1A1915]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3 py-3.5 leading-relaxed ${
                              cIdx === 0 ? 'font-semibold text-[#9A6700]' : ''
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </BlurReveal>
        ))}
      </div>
    </article>
  );
}
