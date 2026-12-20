export const SITE_CONFIG = {
  modelName: 'Clarion-E1',
  modelSubtitle: 'Era 5 ModernBERT Matryoshka Text Embedding Model',
  shortTagline:
    'Built from first principles in pure PyTorch — transforming an anisotropic 149M-parameter encoder into a sharp, compressible semantic space.',
  backbone: 'answerdotai/ModernBERT-base',
  params: '149M',
  layers: 22,
  dims: [768, 512, 256, 128, 64],
  navLinks: [
    { label: 'Docs', to: '/docs' },
    { label: 'Benchmarks', to: '/benchmarks' },
    { label: 'Vector Space', to: '/space' },
    { label: 'Runs', to: '/runs' },
    { label: 'About', to: '/about' },
    { label: 'Connect', to: '/connect' },
  ],
  author: {
    name: 'Kunal Verma',
    role: 'Integrated M.Tech in Mathematics & Computing',
    institution: 'Indian Institute of Technology (ISM) Dhanbad',
    batch: '2023 – 2028',
    email: 'kunalverma8@gmail.com',
    location: 'Dhanbad, Jharkhand, India',
    highlights: [
      'Winner, Smart India Hackathon 2025 (1st among 68,000+ nationwide teams)',
      '3rd Place out of 80+ teams at Hackfest 2025, IIT (ISM) Dhanbad',
      'Built from scratch without SentenceTransformers training wrappers',
    ],
    githubUrl: 'https://github.com/kunalverma2512',
    linkedinUrl: 'https://www.linkedin.com/in/kunal-verma-596a76287/',
    repoNote: 'clarion-text-embedding-model / Clarion-E1 v1_trained',
  },
};
