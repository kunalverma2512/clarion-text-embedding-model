export const LANDING_CONTENT = {
  hero: {
    eyebrow: 'CLARION-E1 · AN OPEN TEXT EMBEDDING LAB',
    titleLine1: 'Words carry meaning.',
    titleLine2: 'We taught a model to see the distance between them.',
    description:
      'Clarion-E1 starts with ModernBERT and learns semantic geometry completely in the open — written in plain PyTorch so you can type two sentences, watch them move, and understand every piece along the way.',
    primaryCta: { label: 'Open Live Lab', to: '/lab' },
    secondaryCta: { label: 'Read the 9 Chapters', to: '/docs' },
    trustCaption: '125,000 carefully paired examples · 5 flexible vector sizes',
    marqueeItems: [
      'ModernBERT-base · 149M',
      'STS-B Spearman · 0.7718',
      'Recall@10 · 94.4%',
      'Uniformity · -2.8559',
      'GradCache · 2.35 GB VRAM',
      '64d vectors · 12× smaller',
      '1,952 steps · NVIDIA A100',
    ],
    featuredCard: {
      badge: 'v1_trained · A100',
      title: 'When you ask a real question, the right paragraph lands in the top 10 almost every time.',
      metric: '94.4%',
      metricCaption: 'Recall@10 on 3,000 unseen passages',
      to: '/benchmarks',
    },
  },

  philosophy: {
    text: 'Reading a sentence is only half the story. Knowing which two sentences share the same heart is the other half.',
  },

  beforeAfter: {
    eyebrow: 'HOW A MODEL GROWS',
    title: 'Start with a model that knows English. Teach it how ideas connect.',
    lead: 'We never throw away what pretraining taught us. Instead, we build right on top of a strong language foundation and give it a clearer sense of direction.',
    before: {
      label: 'Where Pretraining Begins',
      headline: 'Built to read every word in context.',
      description:
        'A freshly pretrained encoder like ModernBERT already understands grammar, tone, and everyday facts. Because it practiced by filling in missing words, its sentence summaries naturally sit close together in one shared neighborhood.',
      items: [
        'Rich contextual understanding across 22 Transformer layers.',
        'Trained on Masked Language Modeling to guess hidden tokens.',
        'Unrelated sentences still share an average cosine near 0.92.',
        'An ideal starting point waiting for a sense of similarity.',
      ],
    },
    after: {
      label: 'Where Clarion-E1 Arrives',
      headline: 'Tuned to sense what belongs together — and what does not.',
      description:
        'By adding attention-masked pooling, unit-sphere normalization, and contrastive training across 125,000 examples, Clarion-E1 opens up the whole map so similar ideas stay warm and different topics have space.',
      items: [
        'Unrelated topics step cleanly apart to 0.15–0.21 cosine.',
        'Attention-masked pooling reads every real word and ignores padding.',
        '94.4% Recall@10 and 0.7718 human similarity correlation.',
        'Shrinks smoothly from 768 numbers to 64 with no retraining.',
      ],
    },
  },

  barChart: {
    eyebrow: 'WHAT IT FEELS LIKE IN PRACTICE',
    title: 'Three thousand passages. One real question. Does the right answer rise to the top?',
    lead: 'Benchmarks only matter when you picture someone actually searching for an answer. Pick any metric below and watch how contrastive training shifts real-world retrieval and human alignment.',
    metrics: [
      {
        id: 'recall10',
        label: 'Recall@10',
        unit: '%',
        max: 100,
        story:
          'Picture searching a library of 3,000 paragraphs for one helpful answer. Before contrastive training, the right paragraph made the top 10 only 16.5% of the time. Clarion-E1 brings it home 94.4% of the time — more than five times as often.',
        baseLabel: 'Pretrained Foundation',
        baseValue: 16.5,
        trainedLabel: 'Clarion-E1 (768d)',
        trainedValue: 94.4,
      },
      {
        id: 'sts',
        label: 'STS-B Spearman',
        unit: '',
        max: 1,
        story:
          'When people read 1,379 unseen sentence pairs and decide which ones say the same thing, Clarion-E1 agrees with human ordering at 0.7718 — up from 0.4255 at the starting line.',
        baseLabel: 'Pretrained Foundation',
        baseValue: 0.4255,
        trainedLabel: 'Clarion-E1 (768d)',
        trainedValue: 0.7718,
      },
      {
        id: 'ndcg10',
        label: 'NDCG@10',
        unit: '',
        max: 1,
        story:
          'Finding the answer matters, and finding it near the very top matters even more. NDCG@10 rewards ranking the right passage #1 or #2 — moving from 0.0877 up to 0.5979.',
        baseLabel: 'Pretrained Foundation',
        baseValue: 0.0877,
        trainedLabel: 'Clarion-E1 (768d)',
        trainedValue: 0.5979,
      },
      {
        id: 'anisotropy',
        label: 'Anisotropy (Lower = More Room)',
        unit: '',
        max: 1,
        story:
          'Think of anisotropy as how crowded the room feels for unrelated ideas. Bringing it down from 0.9209 to 0.2619 gives cooking, science, music, and finance plenty of breathing space across the sphere.',
        baseLabel: 'Pretrained Foundation',
        baseValue: 0.9209,
        trainedLabel: 'Clarion-E1 (768d)',
        trainedValue: 0.2619,
      },
    ],
  },

  stickyStages: [
    {
      step: '01',
      category: 'Five Eras',
      title: 'How computers learned to read meaning, one idea at a time.',
      description:
        'From counting exact words with Bag-of-Words and BM25, to static Word2Vec vectors, to context-aware BERT, to Era 5 models like Clarion-E1 — every generation solved one real limit of the last.',
      tags: ['BM25 & TF-IDF', 'Word2Vec', 'Bi-Encoders', 'Era 5 MRL'],
      cta: 'Read Chapter 01',
      to: '/docs/history-and-eras',
      slotVariant: 'card-warm',
      slotLabel: 'Stage 01 Visual',
      quote: '"Every new era grew out of curiosity about what the previous era could not quite see yet."',
      quoteMeta: 'Chapter 01 · Five Eras of Text Embeddings',
    },
    {
      step: '02',
      category: 'Tokenization',
      title: 'Turning human sentences into Lego bricks the model can read.',
      description:
        'Before a model reads a single idea, it breaks text into subword tokens, marks padding with a 1/0 attention mask, and adds a gentle "query:" or "passage:" cue so one model handles both search roles naturally.',
      tags: ['Byte-Level BPE', 'Attention Mask', '"query: "', '"passage: "'],
      cta: 'Read Chapter 02',
      to: '/docs/tokenization',
      slotVariant: 'card-slate',
      slotLabel: 'Stage 02 Visual',
      quote: '"A single gentle prefix tells the model whether you are asking a question or offering a fact."',
      quoteMeta: 'Chapter 02 · Tokenization & Task Routing',
    },
    {
      step: '03',
      category: 'The Backbone',
      title: 'Standing on 22 layers of modern language understanding.',
      description:
        'We build on answerdotai/ModernBERT-base — 149 million parameters equipped with Rotary Position Embeddings (RoPE), Pre-LayerNorm, and GeGLU blocks — letting every word read full context in both directions.',
      tags: ['22 Layers', '149M Params', 'RoPE', 'GeGLU FFN'],
      cta: 'Read Chapter 03',
      to: '/docs/transformer-modernbert',
      slotVariant: 'card-gold',
      slotLabel: 'Stage 03 Visual',
      quote: '"Good research respects strong foundations so energy goes into the new idea that matters."',
      quoteMeta: 'Chapter 03 · answerdotai/ModernBERT-base',
    },
    {
      step: '04',
      category: 'Pooling & Sphere',
      title: 'Listening to real words and giving every sentence equal length.',
      description:
        'Our hand-written PyTorch pooling zeroes out every [PAD] slot before averaging, then L2 normalization places every vector at length 1.0000 on a unit hypersphere so only the angle of meaning counts.',
      tags: ['Masked Pooling', '||v|| = 1.0000', 'Anisotropy 0.26', 'Uniformity -2.86'],
      cta: 'Read Chapter 04',
      to: '/docs/pooling-and-geometry',
      slotVariant: 'card-studio',
      slotLabel: 'Stage 04 Visual',
      quote: '"When blank padding stays silent and lengths match, only meaning decides who sits beside whom."',
      quoteMeta: 'Chapter 04 · Pooling & Unit Hypersphere',
    },
    {
      step: '05',
      category: 'Contrastive Data',
      title: 'Teaching meaning through 125,000 thoughtful comparisons.',
      description:
        'Nobody knows the right 768 numbers for one sentence alone. So we pair AllNLI logic (50k) with MS MARCO search (75k), mine tempting BM25 hard negatives, and guard against accidental matches with a Jaccard check.',
      tags: ['50k AllNLI', '75k MS MARCO', 'BM25 Mining', 'Jaccard < 0.70'],
      cta: 'Read Chapter 05',
      to: '/docs/contrastive-data',
      slotVariant: 'card-obsidian',
      slotLabel: 'Stage 05 Visual',
      quote: '"A tempting wrong answer teaches a model far more than an obviously unrelated sentence ever could."',
      quoteMeta: 'Chapter 05 · Curating 125,000 Triplets',
    },
    {
      step: '06',
      category: 'Training Engine',
      title: 'Teaching five vector sizes at once inside tiny GPU memory.',
      description:
        'Matryoshka InfoNCE supervises 768, 512, 256, 128, and 64 numbers together, while two-pass GradCache trains a full batch of 128 examples inside just 2.35 GB of VRAM — with zero shortcuts in the math.',
      tags: ['tau = 0.05', 'Batch 128', 'Matryoshka MRL', '2.35 GB VRAM'],
      cta: 'Read Chapter 06',
      to: '/docs/training-engine',
      slotVariant: 'card-warm',
      slotLabel: 'Stage 06 Visual',
      quote: '"Exact contrastive math without needing a room full of giant GPUs."',
      quoteMeta: 'Chapter 06 · 1,952 steps · NVIDIA A100',
    },
    {
      step: '07',
      category: 'Evaluation',
      title: 'Checking human agreement, open space, and real search rank.',
      description:
        'One score never tells the whole story. We test human ordering (STS-B Spearman 0.7718), sphere health (Alignment and Uniformity), and unseen passage search (Recall@10 94.4%, MRR@10, and NDCG@10).',
      tags: ['STS-B 0.7718', 'Recall@10 94.4%', 'MRR@10 0.4935', 'NDCG@10 0.5979'],
      cta: 'Read Chapter 07',
      to: '/docs/evaluation-metrics',
      slotVariant: 'card-gold',
      slotLabel: 'Stage 07 Visual',
      quote: '"Honest metrics turn a vague feeling about model quality into something you can actually trust."',
      quoteMeta: 'Chapter 07 · Unseen Evaluation Suite',
    },
    {
      step: '08',
      category: 'Real-World Use',
      title: 'Putting flexible vectors to work in search, clustering, and RAG.',
      description:
        'Pick 512d for peak retrieval, 256d to store three times as many paragraphs in memory, or 64d for 12× smaller indexes — and combine Clarion-E1 with BM25 in hybrid search for dependable answers.',
      tags: ['Semantic Search', 'Hybrid + BM25', 'RAG Grounding', '64d–768d'],
      cta: 'Read Chapter 08',
      to: '/docs/applications-and-rag',
      slotVariant: 'card-slate',
      slotLabel: 'Stage 08 Visual',
      quote: '"One trained checkpoint adapts calmly whether you need maximum detail or a tiny memory footprint."',
      quoteMeta: 'Chapter 08 · Practical Applications & RAG',
    },
    {
      step: '09',
      category: 'Engineering',
      title: 'Verified locally on M4, logged across 10 runs, served cleanly.',
      description:
        'Every layer passed 23 unit tests on an Apple Silicon M4 before using a single cloud GPU minute. RunMonitor logs every run automatically, and Showcase Mode lets FastAPI serve reports with zero idle memory.',
      tags: ['23 PyTorch Tests', '10 Logged Runs', 'FastAPI', 'Showcase Mode'],
      cta: 'Read Chapter 09',
      to: '/docs/engineering-and-serving',
      slotVariant: 'card-obsidian',
      slotLabel: 'Stage 09 Visual',
      quote: '"Calm engineering habits make an experiment reproducible long after training finishes."',
      quoteMeta: 'Chapter 09 · M4 Checks, A100 Run & Serving',
    },
  ],

  matryoshkaTiers: [
    {
      dim: 768,
      title: '768 Dimensions',
      subtitle: 'Full detail (1× index)',
      badge: null,
      recall10: '94.4%',
      sts: '0.7718',
      ndcg10: '0.5979',
      mrr10: '0.4935',
      anisotropy: '0.2619',
      size: '1× (Full)',
      summary:
        'Keep every single number when accuracy matters most — thoughtful QA, deep document lookup, and fine semantic comparisons.',
    },
    {
      dim: 512,
      title: '512 Dimensions',
      subtitle: '33% lighter (1.5×)',
      badge: 'Sweet Spot',
      recall10: '94.7%',
      sts: '0.7698',
      ndcg10: '0.5999',
      mrr10: '0.4957',
      anisotropy: '0.2311',
      size: '1.5× smaller',
      summary:
        'Our unexpected favorite: trims a third of your storage while reaching peak Recall@10 (94.7%) and peak NDCG@10 (0.5999).',
    },
    {
      dim: 256,
      title: '256 Dimensions',
      subtitle: '67% lighter (3×)',
      badge: null,
      recall10: '93.4%',
      sts: '0.7593',
      ndcg10: '0.5925',
      mrr10: '0.4892',
      anisotropy: '0.2095',
      size: '3× smaller',
      summary:
        'A calm everyday choice for RAG pipelines — store three times as many paragraphs in memory while staying within a single point of full recall.',
    },
    {
      dim: 128,
      title: '128 Dimensions',
      subtitle: '83% lighter (6×)',
      badge: null,
      recall10: '93.1%',
      sts: '0.7540',
      ndcg10: '0.5860',
      mrr10: '0.4804',
      anisotropy: '0.2075',
      size: '6× smaller',
      summary:
        'Light and snappy for larger archives where keeping your entire vector index comfortably in RAM saves real money.',
    },
    {
      dim: 64,
      title: '64 Dimensions',
      subtitle: '92% lighter (12×)',
      badge: '12× Smaller',
      recall10: '90.1%',
      sts: '0.7447',
      ndcg10: '0.5682',
      mrr10: '0.4684',
      anisotropy: '0.1965',
      size: '12× smaller',
      summary:
        'One-twelfth the storage, zero retraining, and still finding the right paragraph in the top 10 more than nine times out of ten.',
    },
  ],

  diagnostics: [
    {
      id: 'separation',
      title: 'Two Worlds, Clearly Apart',
      tag: '0.8984 → 0.1566',
      quote:
        '"Saturn’s rings are made mostly of ice and dust." and "Hash tables offer constant average lookup complexity." Clarion-E1 places planets and algorithms worlds apart so they never confuse a search.',
      author: 'Topic Separation',
      role: '768d Unrelated Pair',
    },
    {
      id: 'zero-overlap',
      title: 'Same Idea, Different Words',
      tag: '+0.44 Above Floor',
      quote:
        '"My laptop battery drains way too quickly" and "The notebook loses power in less than an hour." Zero matching content words — yet Clarion-E1 sees they mean the same thing immediately.',
      author: 'Meaning Over Keywords',
      role: 'Live Lab Example',
    },
    {
      id: 'horizon',
      title: 'Where We Go Next',
      tag: 'Clarion-E2 Horizon',
      quote:
        'Teaching future versions about flipped roles ("dog chased cat" vs. "cat chased dog") and expanding ModernBERT’s context to 2,048+ tokens are the next chapters we are excited to explore.',
      author: 'Next Research Horizon',
      role: 'Planned for E2',
    },
  ],

  kpis: [
    { main: '0.77', accent: '18', label: 'How closely rankings match human judgment on STS-B.' },
    { main: '94.4', accent: '%', label: 'Unseen questions finding their answer in the top 10.' },
    { main: '72', accent: '%', label: 'More open space across the sphere after training.' },
    { main: '12', accent: '×', label: 'Smaller 64d index keeping 90.1% top-10 recall.' },
  ],

  faqTabs: {
    Foundations: [
      {
        q: 'Why does 0.64 on Clarion-E1 show a stronger match than 0.94 before training?',
        a: 'Cosine similarity is not an exam score out of 100 — what matters is how far a pair stands above random unrelated sentences. Before contrastive training, unrelated sentences sit around 0.89 (so 0.94 is just +0.05 above noise). On Clarion-E1, unrelated pairs sit near 0.20, so 0.64 stands +0.44 above noise — nearly nine times clearer.',
      },
      {
        q: 'How is Clarion-E1 different from a Cross-Encoder?',
        a: 'A Bi-Encoder like Clarion-E1 reads each document once and saves its vector so searches across thousands of paragraphs happen in milliseconds. A Cross-Encoder reads a question and one candidate together for deeper reranking. Great real-world systems use both as teammates.',
      },
      {
        q: 'Why write the pooling and loss code by hand in PyTorch?',
        a: 'Libraries like SentenceTransformers are wonderful for shipping fast. Here, our goal was genuine understanding — writing attention-masked pooling, L2 normalization, InfoNCE, Matryoshka slices, and GradCache by hand makes every single equation tangible.',
      },
    ],
    Training: [
      {
        q: 'How did a batch of 128 fit inside just 2.35 GB of GPU memory?',
        a: 'With exact two-pass GradCache. Pass 1 runs tiny chunks of 32 without storing gradients just to gather vectors and compute the exact loss gradients. Pass 2 replays each chunk with gradients turned on and applies those cached values — mathematically identical updates, tiny memory footprint.',
      },
      {
        q: 'Why combine AllNLI and MS MARCO datasets?',
        a: 'Each brings a gift the other lacks: AllNLI teaches careful sentence-to-sentence logic (entailment vs. contradiction), while MS MARCO teaches real question-to-passage search.',
      },
      {
        q: 'How do you keep BM25 hard negatives honest?',
        a: 'Sometimes BM25 pulls up a second valid answer by mistake. Our Jaccard filter checks word overlap with the true answer and skips anything 70% or higher — keeping the negative truly distinct.',
      },
    ],
    Evaluation: [
      {
        q: 'Do I have to retrain to switch between 768d and 64d?',
        a: 'Never. Just take the first 64 numbers from the 768-dim vector and normalize length back to 1. Because all five sizes learned together during training, the earliest coordinates already carry the heart of the meaning.',
      },
      {
        q: 'Why look at Alignment and Uniformity together?',
        a: 'Alignment checks whether similar pairs stand close together. Uniformity checks whether the whole sphere is actually being used instead of crowding one corner. Healthy embeddings balance both.',
      },
    ],
    'Using Clarion-E1': [
      {
        q: 'Which prefix should I pick in the Live Lab?',
        a: 'Comparing two similar sentences like paraphrases? Leave "query:" on both. Searching passages or matching a short question against a longer paragraph? Clarion-E1 pairs "query:" with "passage:" naturally.',
      },
      {
        q: 'How does Showcase Mode keep hosting free?',
        a: 'When LIVE_INFERENCE_ENABLED is false, the API skips loading model weights into memory and still serves every benchmark, 2D plot, chapter, and run report instantaneously. Flip it on anytime you want live demos.',
      },
    ],
  },
};
