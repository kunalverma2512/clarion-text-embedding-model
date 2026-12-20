export const ABOUT_CONTENT = {
  eyebrow: 'THE STORY BEHIND CLARION-E1',
  title: 'Built slowly, honestly, and out in the open — so nothing feels like a magic trick.',
  intro:
    'I wanted to understand text embeddings the way you understand a song you learned to play yourself — not just by pressing play. So instead of calling a three-line wrapper, I wrote every piece of Clarion-E1 in clean PyTorch: how padding stays silent, how a unit sphere keeps angles fair, how hard negatives teach nuance, and how one single model shrinks twelve times over.',

  emblem: {
    eyebrow: 'OUR MARK · APERTURE C',
    title: 'Why the logo looks like a focusing lens',
    description:
      'Clarion means clear, unmistakable sound cutting through noise. Our rounded "Aperture C" mark shows two curving arcs gently gathering scattered language and focusing it straight into one bright yellow focal point — representing a paragraph of human words settling cleanly into a single crisp vector.',
  },

  principles: [
    {
      title: 'Explain Like a Person, Not a Textbook',
      description:
        'If someone reads our page and still has to paste a paragraph into another AI to understand it, we missed the mark. Every formula sits right next to plain human words and concrete examples.',
    },
    {
      title: 'Honor Strong Foundations',
      description:
        'ModernBERT-base and existing open libraries are extraordinary achievements. We measure before and after honestly to see how contrastive specialization builds on top of great pretraining.',
    },
    {
      title: 'Save Every Step, Not Just the Best One',
      description:
        'From Apple Silicon M4 sanity checks to the full NVIDIA A100 run, every experiment leaves behind real logs, hardware telemetry, configs, and interactive curves inside monitoring/.',
    },
    {
      title: 'Small When Needed, Sharp Always',
      description:
        'Training all five Matryoshka sizes together lets Clarion-E1 flex naturally from 768 numbers down to 64 numbers — keeping over 90% top-10 recall in one-twelfth the memory.',
    },
  ],

  roadmap: {
    eyebrow: 'WHAT COMES NEXT',
    title: 'Exciting questions waiting for Clarion-E2',
    description:
      'Every finished version teaches you what to ask next. Here are the three directions I am most excited to explore in Clarion-E2:',
    items: [
      {
        version: '01 · Word Order & Negation',
        text: 'Add carefully crafted examples where flipping the subject and object changes meaning ("dog chased cat" vs. "cat chased dog") alongside subtle negation pairs.',
      },
      {
        version: '02 · Longer Reading Windows',
        text: 'Open up sequence length from 256 tokens to 2,048–8,192 tokens so entire research sections and long documents fit naturally inside one vector.',
      },
      {
        version: '03 · Lightweight Live Hosting',
        text: 'Export a compact quantized ONNX build (~150 MB) so anyone opening this site can run fast live comparisons on CPU in under 50 milliseconds.',
      },
    ],
  },
};
