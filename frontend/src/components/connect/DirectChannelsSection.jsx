import { Mail, ExternalLink, Github, Linkedin } from 'lucide-react';
import { SITE_CONFIG } from '../../content/siteConfig';

export default function DirectChannelsSection() {
  const { author } = SITE_CONFIG;

  return (
    <div className="flex h-full flex-col justify-between rounded-[28px] bg-[#F2C94C] p-8 text-[#1A1915] sm:p-10">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1A1915]/70">
          Say Hello
        </p>
        <h3 className="font-display mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          Always happy to talk ML, search, or a good problem.
        </h3>
        <p className="mt-3 text-sm leading-[1.72] text-[#1A1915]/85">
          Reach out for applied science internships, honest feedback on Clarion-E1, or just to swap notes on representation learning.
        </p>
      </div>

      <div className="mt-8 space-y-3">
        <a
          href={`mailto:${author.email}`}
          className="group flex items-center justify-between rounded-2xl bg-[#1A1915] px-5 py-4 text-white transition-colors hover:bg-[#3F3D36]"
        >
          <div className="flex items-center gap-3.5">
            <Mail size={18} className="text-[#F2C94C]" />
            <span className="font-medium">Mail</span>
          </div>
          <ExternalLink size={15} className="text-white/75" />
        </a>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={author.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 text-[#1A1915] transition-colors hover:bg-[#FEF9E7]"
          >
            <div className="flex items-center gap-3">
              <Github size={18} />
              <span className="font-medium">GitHub</span>
            </div>
            <ExternalLink size={14} />
          </a>

          <a
            href={author.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 text-[#1A1915] transition-colors hover:bg-[#FEF9E7]"
          >
            <div className="flex items-center gap-3">
              <Linkedin size={18} />
              <span className="font-medium">LinkedIn</span>
            </div>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
