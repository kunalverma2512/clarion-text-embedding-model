export const DOCS_CHAPTERS = [
  {
    slug: 'history-and-eras',
    number: '01',
    title: 'What Is a Text Embedding? The Full Story Across Five Eras',
    readTime: '10 min read',
    summary:
      'A calm, complete walk from counting words with Bag-of-Words and BM25 all the way to Word2Vec, BERT, Bi-Encoders, and Era 5 Matryoshka models like Clarion-E1.',
    sections: [
      {
        heading: 'Why computers need numbers to understand meaning',
        paragraphs: [
          'When a human reads the sentence "My laptop battery drains way too quickly" and then reads "The notebook loses power in less than an hour", the brain instantly recognizes that both sentences describe the exact same frustration — even though they do not share a single major word. A computer, however, only sees sequences of character codes. If you only compare exact character strings, those two sentences look completely unrelated.',
          'A text embedding solves this bridge between language and mathematics. It is simply a fixed-length list of decimal numbers — for example, 768 numbers in Clarion-E1 — arranged in a coordinate space where sentences with similar meaning land close together in direction, and sentences about different ideas point in clearly separated directions. You can think of it like a giant library where books are not shelved alphabetically by title, but physically arranged by what they actually talk about.',
          'Over the past two decades, researchers discovered five major generations of turning text into numbers. Understanding all five makes modern models feel completely logical rather than mysterious.',
        ],
        inPlainWords:
          'Every new era of NLP embeddings was born because researchers noticed one real limit in the previous era and invented a clean idea to solve it. Nothing replaced the older idea out of disrespect — in fact, Era 1 (BM25) is still widely used alongside neural embeddings in hybrid search today.',
      },
      {
        heading: 'From counting words to contextual geometry',
        paragraphs: [
          'In Era 1 (Sparse Representations: Bag-of-Words, TF-IDF, and BM25), every word in the vocabulary gets its own column in a huge table, and a document simply stores how many times each word appears. TF-IDF improves this by lowering the importance of common words like "the" or "and", and BM25 adds a gentle saturation curve so repeating a word 50 times does not unfairly beat mentioning it 3 times. Sparse methods are wonderfully fast and exact for part numbers, legal codes, or rare names, yet they struggle when someone writes "car" and the document says "automobile".',
          'In Era 2 (Static Dense Embeddings: Word2Vec, GloVe, and FastText), researchers realized words can be learned from their neighbors. Word2Vec introduced two famous ideas: Skip-Gram (given one center word, predict the words around it) and CBOW (given surrounding words, predict the center word). GloVe added global word co-occurrence statistics, and FastText broke words into character pieces so unseen spellings still got sensible vectors. These gave us compact 300-number vectors where related concepts clustered nicely — yet each word had only ONE fixed vector forever, so the word "bank" got the exact same numbers in "river bank" and "central bank".',
          'In Era 3 (Contextual Transformers: BERT and beyond), self-attention allowed every word in a sentence to look at all the other words before producing its vector. Now "bank" next to "interest rates" produces a completely different representation than "bank" next to "water". However, BERT was originally trained to fill in blanked-out words (Masked Language Modeling), not to compare whole sentence directions — so averaging its raw outputs naturally keeps vectors clustered within a narrow cone.',
          'In Era 4 (Sentence-BERT & Bi-Encoders), researchers fine-tuned those brilliant pretrained Transformers on pairs of sentences using contrastive objectives. Instead of passing a query and candidate together through a Cross-Encoder for every single search (which is wonderfully accurate for reranking top candidates, yet slow across millions of docs), a Bi-Encoder converts each document once into a single vector ahead of time and searches at lightning speed.',
          'In Era 5 (Modern Backbones, Matryoshka & Multi-Stage Systems — where Clarion-E1 lives), we pair stronger modern encoders like ModernBERT (with Rotary Position Embeddings and GeGLU blocks) with task-aware prefixes ("query:" and "passage:"), carefully mined hard negatives, exact large-batch contrastive gradients (GradCache), and Matryoshka Representation Learning so one single model works smoothly at 768, 512, 256, 128, or even 64 dimensions.',
        ],
        comparisonTable: {
          headers: ['Era', 'Representative Methods', 'What It Solved', 'Natural Strength Today'],
          rows: [
            ['Era 1', 'Bag-of-Words, TF-IDF, BM25', 'Fast document indexing & keyword relevance', 'Exact IDs, names, hybrid lexical recall'],
            ['Era 2', 'Word2Vec, GloVe, FastText', 'Compact semantic word meaning in dense space', 'Fast conceptual foundation & lightweight NLP'],
            ['Era 3', 'BERT, RoBERTa', 'Context-aware meaning inside full sentences', 'Rich language understanding backbone'],
            ['Era 4', 'Sentence-BERT, E5, BGE', 'Fast sentence-level Bi-Encoder retrieval', 'Large-scale semantic search & clustering'],
            ['Era 5', 'ModernBERT + MRL + GradCache (Clarion-E1)', 'Modern rotary architecture & 12x shrinkable vectors', 'Flexible RAG, memory-efficient vector indexes'],
          ],
        },
      },
      {
        heading: 'Bi-Encoders and Cross-Encoders work better together',
        paragraphs: [
          'It helps to see Bi-Encoders and Cross-Encoders as two teammates in a relay race rather than rivals. A Bi-Encoder like Clarion-E1 encodes every document separately ahead of time so a user query can scan 100,000 passages in a few milliseconds and bring back the best 20 candidates. A Cross-Encoder then reads those 20 candidates jointly alongside the query token by token to pick the finest top 3 answers.',
          'By mastering how a Bi-Encoder is built and measured in Clarion-E1, you naturally understand the backbone that powers modern search engines, recommendation pipelines, and Retrieval-Augmented Generation (RAG) assistants.',
        ],
      },
    ],
  },
  {
    slug: 'tokenization',
    number: '02',
    title: 'Tokenization: Turning Human Language Into Numbers',
    readTime: '9 min read',
    summary:
      'How raw sentences are split into subword pieces — the "Goldilocks zone" between whole words and raw characters — and how WordPiece, BPE, and Unigram work.',
    sections: [
      {
        heading: 'Why we neither split strictly by words nor by single letters',
        paragraphs: [
          'Before a neural network can read even one syllable, text must be sliced into discrete pieces called tokens and mapped to integer IDs inside a vocabulary lookup table. There are two naive ways to do this, and both hit natural trade-offs.',
          'If every whole English word gets its own ID, the vocabulary quickly explodes into hundreds of thousands of entries, and a tiny typo or rare compound word like "unbelievable" or "photosynthesizing" collapses into an unknown token [UNK]. On the other hand, if every individual letter gets an ID, the vocabulary stays tiny (under 100 characters), yet a single paragraph becomes thousands of tokens long — forcing the Transformer to work very hard just to re-learn what a simple word looks like.',
          'Subword tokenization sits comfortably in the Goldilocks zone between those two extremes. Common words like "water" or "bank" remain a single whole token, while rare or compound words gracefully split into reusable building blocks like "play" + "ing" or "micro" + "biology". This keeps vocabulary size practical (around 50,000 tokens in ModernBERT) while letting the model understand virtually any word it encounters.',
        ],
        inPlainWords:
          'Think of subword tokens like Lego bricks. You do not need one single custom plastic piece for every house in the world, and you also do not want to build a house from individual grains of sand. Reusable bricks give you speed, structure, and creativity all at once.',
      },
      {
        heading: 'The three classic subword algorithms',
        paragraphs: [
          'Byte-Pair Encoding (BPE) starts with single characters (or raw UTF-8 bytes in Byte-Level BPE, used by ModernBERT and many modern LLMs) and repeatedly merges whichever adjacent pair appears most often across the training text until reaching the target vocabulary size. It is simple, deterministic, and guarantees zero unknown characters because every possible text can be expressed as bytes.',
          'WordPiece (popularized by BERT) looks very similar during inference, splitting rare words with continuation markers like "##ing". During training, however, instead of blindly merging the most frequent pair, WordPiece picks the merge that maximizes the likelihood of the training corpus — favoring pairs whose pieces appear together surprisingly often compared to appearing apart.',
          'Unigram Language Model works in the opposite direction: it begins with a large candidate vocabulary of subwords and gradually prunes away pieces whose removal hurts overall text probability the least, using Expectation-Maximization (EM). Because a single word can be split in multiple valid ways, Unigram can even sample alternative splits during training for stronger robustness.',
        ],
        comparisonTable: {
          headers: ['Algorithm', 'Direction', 'Selection Rule', 'Where You Commonly See It'],
          rows: [
            ['BPE / Byte-Level BPE', 'Bottom-up (merge)', 'Most frequent adjacent pair', 'ModernBERT, GPT family, Llama'],
            ['WordPiece', 'Bottom-up (merge)', 'Highest corpus likelihood gain', 'Original BERT, DistilBERT'],
            ['Unigram LM', 'Top-down (prune)', 'Smallest probability loss on removal', 'T5, Albert, SentencePiece'],
          ],
        },
      },
      {
        heading: 'Special tokens and Clarion-E1 task prefixes',
        paragraphs: [
          'Along with regular word pieces, tokenizers attach helpful boundary tokens. In encoder models, [CLS] marks the start of the sequence, [SEP] marks the end, and [PAD] fills shorter sentences in a batch so all rows form a neat rectangular matrix for fast GPU multiplication. The companion attention_mask stores 1 for real tokens and 0 for [PAD] tokens so the model always knows where real meaning ends.',
          'In Clarion-E1, we also add a gentle prefix signal right before tokenizing: short search requests begin with "query: " and informative documents begin with "passage: ". You can inspect the exact resulting tokens, IDs, and 1/0 attention mask live inside the Token Inspector tab of our Live Lab.',
        ],
        workedExample: {
          title: 'What enters Clarion-E1 when you search',
          lines: [
            'Raw query:       "Why do vaccines protect us?"',
            'Formatted text:  "query: Why do vaccines protect us?"',
            'Attention mask:  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, ...]',
            'Meaning:         Every 1 contributes to pooling; every 0 ([PAD]) is strictly excluded.',
          ],
        },
      },
    ],
  },
  {
    slug: 'transformer-modernbert',
    number: '03',
    title: 'Inside the Transformer & ModernBERT Backbone',
    readTime: '12 min read',
    summary:
      'A gentle, hierarchical explanation from Attention to Self-Attention (Q, K, V), Multi-Head Attention, Residual LayerNorm, RoPE, and GeGLU inside ModernBERT-base.',
    sections: [
      {
        heading: 'From simple Attention to Multi-Head Self-Attention',
        paragraphs: [
          'Suppose you read the sentence: "The scientist placed the microscope on the table because it was fragile." How do you know the word "it" refers to the microscope rather than the table? Your brain looks back at earlier words, checks context, and focuses strongly on "microscope". That selective focusing mechanism is Attention.',
          'When a sentence compares every word inside itself against every other word inside that same sentence, we call it Self-Attention. To make this mathematical, each token vector generates three smaller projections using learned weight matrices: a Query (Q — "what am I looking for?"), a Key (K — "what information do I offer?"), and a Value (V — "what exact content should I pass along if selected?"). Comparing a token’s Query against every other token’s Key produces attention weights via Softmax, which then blend the Value vectors into a richer, context-aware update.',
          'Now imagine reading that sentence from several angles at the same time: one angle tracks grammar (which noun matches which verb), another tracks pronoun links ("it" -> "microscope"), and another tracks tone or domain. Multi-Head Attention simply runs several smaller Q/K/V attention workers ("heads") in parallel inside every layer, lets each specialize in a different relationship, and combines their discoveries cleanly.',
        ],
        formula: {
          expression: 'Attention(Q, K, V) = softmax( (Q · K^T) / sqrt(d_k) ) · V',
          terms: [
            'Q · K^T computes how strongly each token aligns with every other token in the sequence.',
            'Dividing by sqrt(d_k) keeps dot products well-scaled so Softmax does not saturate into flat gradients.',
            'Multiplying those probability weights by V blends relevant context directly into the updated token vector.',
          ],
        },
      },
      {
        heading: 'Residuals, Pre-LayerNorm, RoPE, and GeGLU',
        paragraphs: [
          'Deep neural networks stack dozens of these attention layers. Two quiet architectural heroes keep training steady across 22 layers. First, Residual Connections simply add a layer’s input back to its output (x + Layer(x)) — giving gradients a clean highway straight back to early layers during backpropagation. Second, Layer Normalization steadies the scale and center of numbers inside each token vector so values neither shrink to zero nor explode wildly.',
          'ModernBERT upgrades the 2018 BERT recipe with two refined ideas used widely across modern AI labs. Rotary Position Embeddings (RoPE) encode word order by gently rotating Q and K vectors according to their position in the sentence, so attention naturally understands relative distance ("3 words apart") even across longer passages. And inside each Feed-Forward Network (FFN), GeGLU uses a gated multiplication mechanism allowing the network to smoothly control how much of each extracted feature flows onward.',
        ],
        inPlainWords:
          'Why did we build Clarion-E1 on top of pretrained answerdotai/ModernBERT-base (149M params, 22 layers)? Because teaching a model English grammar, vocabulary, and world knowledge from scratch takes enormous compute and billions of web pages. By respecting ModernBERT’s strong pretrained foundation and removing only the final Masked-LM word-guessing head, we can focus all our training energy on teaching sharp semantic geometry.',
      },
      {
        heading: 'Quick anatomy comparison',
        paragraphs: [
          'Seeing the classic encoder blueprint side by side with ModernBERT helps clarify why Era 5 models feel faster, cleaner, and easier to extend.',
        ],
        comparisonTable: {
          headers: ['Design Element', 'Classic BERT-base (2018)', 'ModernBERT-base (Clarion-E1)'],
          rows: [
            ['Encoder Depth', '12 layers · 768 width', '22 layers · 768 width'],
            ['Position Encoding', 'Learned absolute tables', 'Rotary Position Embeddings (RoPE)'],
            ['FFN Block', 'Standard GELU MLP', 'GeGLU gated feed-forward block'],
            ['Norm Placement', 'Post-LayerNorm', 'Pre-LayerNorm (stable deep gradients)'],
            ['Task Head Used', 'MLM word prediction head', 'Removed -> replaced with Mean Pooling + L2 Norm'],
          ],
        },
      },
    ],
  },
  {
    slug: 'pooling-and-geometry',
    number: '04',
    title: 'Pooling, Unit Hyperspheres & Anisotropy',
    readTime: '10 min read',
    summary:
      'Step-by-step numbers showing how Attention-Masked Mean Pooling collapses token sequences into one clean vector, why L2 normalization matters, and how Anisotropy works.',
    sections: [
      {
        heading: 'From a variable list of token vectors to one fixed vector',
        paragraphs: [
          'After a 5-word sentence passes through ModernBERT’s 22 layers, the output shape is (5, 768): one rich contextual vector per word piece. A 20-word sentence produces (20, 768). Yet when you want to compare two sentences with a single number, you need one single 768-number summary vector for each sentence regardless of length.',
          'The cleanest and most reliable modern way to create that summary is Attention-Masked Mean Pooling. First, we expand the 1/0 attention_mask across all 768 columns and multiply element-by-element so every [PAD] vector becomes strictly zeros. Next, we add up all remaining genuine token vectors column by column. Finally, we divide by the exact count of genuine tokens (clamped safely at 1e-9 to avoid dividing by zero).',
        ],
        workedExample: {
          title: 'Tiny 2-dimension numeric walkthrough',
          lines: [
            'Token 1 ("query:"):  [0.8, 0.2]   mask = 1  -> kept',
            'Token 2 ("pasta"):   [0.4, 1.0]   mask = 1  -> kept',
            'Token 3 ("[PAD]"):   [5.0, 5.0]   mask = 0  -> zeroed out!',
            'Masked Sum:          [1.2, 1.2]',
            'Real token count:    2  (NOT 3!)',
            'Pooled Vector:       [0.6, 0.6]',
            'Without masking:     [2.07, 2.07] — completely pulled toward padding noise!',
          ],
        },
        formula: {
          expression: 'v_pooled = sum_t (mask_t · h_t) / max(sum_t mask_t, 1e-9)',
          terms: [
            'h_t is the final 768-dim contextual vector at token position t.',
            'mask_t is 1 for genuine text/prefix tokens and strictly 0 for [PAD] tokens.',
          ],
        },
      },
      {
        heading: 'L2 Normalization, Cosine Similarity, and Dot Product',
        paragraphs: [
          'Once pooled, we perform L2 Normalization: divide every number in the vector by the vector’s total Euclidean length (square root of the sum of squared numbers). Every sentence vector now has length exactly 1.0000, placing every piece of text in the world on the surface of a single 768-dimensional sphere — the Unit Hypersphere.',
          'Why is this geometric step so helpful? Imagine two arrows pointing in the exact same semantic direction, except one is twice as long simply because it came from a longer paragraph. A plain Dot Product mixes angle AND length together, which can let verbose documents overpower crisp exact answers. Cosine Similarity measures purely the angle between two arrows (1.0 = exact same direction, 0.0 = perpendicular / unrelated). And once both vectors are L2-normalized to length 1, Dot Product and Cosine Similarity become mathematically identical — giving us clean angle-only accuracy at maximum GPU/CPU speed!',
        ],
      },
      {
        heading: 'Understanding Anisotropy with a calm picture',
        paragraphs: [
          'Picture a globe representing all possible ideas in human language — Cooking near one continent, Finance near another, Astronomy on the opposite ocean, and Algorithms across the equator. When a Transformer is freshly pretrained for predicting masked words, its sentence averages naturally gather inside one small neighborhood of that globe. Researchers call this directional crowding Anisotropy.',
          'Anisotropy is not a flaw in the Transformer’s language ability; it simply reflects that Masked Language Modeling never asked the model to spread unrelated sentences apart across the sphere. Measuring random pairs on raw ModernBERT gives an average cosine around 0.9209. Contrastive training gently opens up that globe, guiding Clarion-E1 down to 0.2619 at 768d (and 0.1965 at 64d) so unrelated ideas sit wide apart while true paraphrases stay warmly together.',
        ],
        inPlainWords:
          'When you look at a cosine score of 0.64 on Clarion-E1 beside 0.94 on a raw pretrained encoder, remember the globe picture! The raw encoder starts every sentence around 0.89, so 0.94 is only +0.05 above background. Clarion-E1 starts unrelated sentences around 0.20, so 0.64 stands +0.44 above background — a remarkably clearer semantic signal.',
      },
    ],
  },
  {
    slug: 'contrastive-data',
    number: '05',
    title: 'Contrastive Learning & Curating 125,000 Triplets',
    readTime: '9 min read',
    summary:
      'Why you cannot train an embedding on a single sentence alone, how Anchor/Positive/Hard Negative triplets teach subtle meaning, and how BM25 mining stays clean.',
    sections: [
      {
        heading: 'Why we train on relationships instead of single sentences',
        paragraphs: [
          'When teaching a photo classifier to spot cats, you can point to one image and say "this label is cat." With text embeddings, however, nobody in the universe knows what the exact "correct" 768 decimal numbers should be for a single sentence by itself — only that two sentences with the same meaning should point in similar directions, and unrelated or contradicting sentences should point far away.',
          'That insight leads directly to Contrastive Learning. Instead of feeding isolated sentences, every training example is a carefully chosen Triplet: an Anchor (usually a query or premise), a Positive (a genuinely matching answer or entailment), and a Hard Negative (a tempting distractor that looks similar on the surface yet means something different).',
        ],
        workedExample: {
          title: 'Anatomy of one teaching triplet',
          lines: [
            'Anchor:         "How do I boil pasta properly on a stove?"',
            'Positive:       "Cook pasta in plenty of boiling salted water and stir early."',
            'Hard Negative:  "Rinse white rice thoroughly before simmering it covered on a stove."',
            'Why it teaches: Easy negatives ("stock market") are effortless. A cooking distractor',
            '                sharing the word "stove" forces the encoder to read actual meaning.',
          ],
        },
      },
      {
        heading: 'Blending AllNLI (50k) and MS MARCO (75k)',
        paragraphs: [
          'Data diversity shapes what your embedding space feels like in practice. Clarion-E1 combines two complementary open research datasets totaling 125,000 training triplets, with a strictly separated 2,000-triplet validation set for honest progress tracking.',
          'AllNLI (50,000 triplets) brings logical entailment pairs as positives and explicit contradictions as hard negatives — teaching crisp symmetric sentence-to-sentence understanding (which shines on semantic similarity benchmarks like STS-B). MS MARCO (75,000 triplets) brings real web search questions paired with relevant passages — teaching asymmetric query-to-document retrieval used in search engines and RAG pipelines.',
        ],
      },
      {
        heading: 'BM25 Hard Negative Mining & the Jaccard False-Negative Guard',
        paragraphs: [
          'How do we find convincing hard negatives automatically across thousands of passages? We use BM25 (Era 1!) as our smart assistant: for each query, BM25 fetches passages that share high keyword overlap with the query even though they are not marked as the answer. Those lexical look-alikes make terrific hard negatives.',
          'There is one subtle trap to guard against: occasionally BM25 finds another passage that actually IS a valid alternative answer and accidentally marks it as negative. Pushing a truly matching answer away hurts learning (a "false negative"). Clarion-E1 protects against this using a Jaccard similarity check: if the candidate negative shares 70% or more of its word set with the true positive (Jaccard >= 0.70), our miner skips it and picks a safer hard negative.',
        ],
      },
    ],
  },
  {
    slug: 'training-engine',
    number: '06',
    title: 'InfoNCE, Temperature, Matryoshka & GradCache',
    readTime: '11 min read',
    summary:
      'Understanding the exact mathematical engine inside Clarion-E1: contrastive cross-entropy, temperature scaling, backpropagation, nested Matryoshka prefixes, and memory-exact GradCache.',
    sections: [
      {
        heading: 'InfoNCE: Turning similarity into a friendly multiple-choice exam',
        paragraphs: [
          'Inside a single training batch of B = 128 triplets, every query faces a challenging multiple-choice question: pick your one true Positive out of 256 choices (your 1 true Positive, the 127 other Positives from neighboring questions inside the same batch, and all 128 explicit Hard Negatives!). That means every single query learns simultaneously against 255 distractors.',
          'We compute the cosine similarity between the query and every candidate, divide those scores by a small number called Temperature (tau = 0.05), and apply standard Cross-Entropy Loss. Notice what dividing by 0.05 really does: it multiplies every cosine difference by 20! So a tiny gap like 0.62 vs 0.60 becomes 12.4 vs 12.0 inside Softmax, giving backpropagation clear, decisive gradients that pull matching pairs closer and gently nudge distractors farther away.',
        ],
        formula: {
          expression: 'L_InfoNCE = -log( exp(cos(q, p+) / 0.05) / sum_j exp(cos(q, d_j) / 0.05) )',
          terms: [
            'q is the L2-normalized query vector; p+ is its matching positive passage vector.',
            'd_j runs across p+, the 127 other in-batch positives, and the 128 explicit hard negatives.',
            'Backpropagation computes how every weight in all 22 ModernBERT layers should nudge slightly to increase cos(q, p+) relative to distractors.',
          ],
        },
      },
      {
        heading: 'Matryoshka Representation Learning (One model, five vector sizes)',
        paragraphs: [
          'Named after wooden Russian nesting dolls where smaller dolls fit gracefully inside larger ones, Matryoshka Representation Learning (MRL) teaches the model to place the most essential semantic clues inside the earliest coordinates of the vector.',
          'During every training step in Clarion-E1, right after Attention-Masked Mean Pooling produces a 768-number vector, we slice it at five nested prefixes: 768, 512, 256, 128, and 64. We L2-normalize each slice independently onto its own smaller unit sphere, compute InfoNCE loss for all five slices, and average those five losses evenly. Because coordinates 0 through 63 participate in every single one of those five losses, optimization naturally packs core meaning right up front — allowing you to shrink embeddings 12x without retraining a second model.',
        ],
        inPlainWords:
          'You only train ONE checkpoint (149M params). Whenever storage is plentiful, you keep all 768 coordinates. Whenever RAM is tight or you index millions of passages, you simply read the first 256, 128, or 64 coordinates and re-normalize!',
      },
      {
        heading: 'Exact Two-Pass GradCache: Batch 128 inside just 2.35 GB VRAM',
        paragraphs: [
          'Contrastive learning loves large batch sizes because each extra example brings more varied distractors into the multiple-choice exam. Unfortunately, keeping full autograd activation graphs in GPU memory for 128 anchors + 128 positives + 128 hard negatives (384 sequences simultaneously) normally demands substantial VRAM.',
          'GradCache solves this cleanly with ZERO mathematical approximation using two passes: in Pass 1, we encode micro-chunks of 32 sequences with torch.no_grad() (almost zero memory!), assemble the full batch-128 embeddings, compute the exact Matryoshka InfoNCE loss, and capture the gradient with respect to those embeddings. In Pass 2, we replay each 32-item chunk with gradients turned ON and multiply through the cached embedding gradient. The final weight updates are mathematically identical to a full giant batch — yet peak CUDA allocation stayed at only 2.35 GB on our A100.',
        ],
      },
    ],
  },
  {
    slug: 'evaluation-metrics',
    number: '07',
    title: 'Measuring Quality: Every Metric Explained Clearly',
    readTime: '9 min read',
    summary:
      'Plain-English intuition and real Clarion-E1 numbers for STS-B Spearman, Pearson, Anisotropy, Alignment, Uniformity, Recall@K, MRR@10, and NDCG@10.',
    sections: [
      {
        heading: 'Correlation with human judgment: STS-B Spearman & Pearson',
        paragraphs: [
          'In the Semantic Textual Similarity Benchmark (STS-B), human annotators read 1,379 unseen sentence pairs and rate how similar they feel on a scale from 0 (completely unrelated) to 5 (virtually identical meaning). We ask Clarion-E1 to score those exact same pairs using cosine similarity, then compare the rankings.',
          'Spearman correlation checks whether our model ranks pairs in the same order humans did (regardless of whether the raw scale sits around 0.2–0.8 or 0–5). Pearson correlation checks linear proportionality. On unseen test pairs, Clarion-E1 lifted STS-B Spearman from 0.4255 to 0.7718.',
        ],
      },
      {
        heading: 'Geometry health: Anisotropy, Alignment, and Uniformity',
        paragraphs: [
          'Wang & Isola popularized two complementary geometric checks for contrastive unit-sphere models. Alignment measures average squared Euclidean distance between true matching pairs (lower means synonyms land close together). Uniformity measures how evenly unrelated sentences spread across the globe (more negative means richer global spread with fewer empty regions).',
          'Together with Anisotropy (average cosine between random sentences, lower = cleaner spread), these three numbers tell the complete geometric story: Clarion-E1 brought Anisotropy from 0.9209 to 0.2619 and pushed Uniformity from -0.3145 all the way to -2.8559.',
        ],
      },
      {
        heading: 'Real search ranking: Recall@K, MRR@10, and NDCG@10',
        paragraphs: [
          'On our 300-query / 3,000-passage retrieval test, Recall@K answers a direct user question: "When a user searches, did the true answer show up anywhere inside the top K results?" At K=10, Clarion-E1 rose from 16.5% to 94.4% (and 90.1% even at 64 dimensions!).',
          'MRR@10 (Mean Reciprocal Rank) rewards placing that answer right near the top: rank #1 scores 1.0, rank #2 scores 0.5, rank #5 scores 0.2, rank #10 scores 0.1. NDCG@10 (Normalized Discounted Cumulative Gain) applies a gentle logarithmic rank discount, working nicely when documents carry graded relevance. Clarion-E1 moved MRR@10 from 0.0694 to 0.4935 and NDCG@10 from 0.0877 to 0.5979.',
        ],
        workedExample: {
          title: 'Seeing MRR in action across 3 sample queries',
          lines: [
            'Query 1: right answer at rank #1  -> reciprocal = 1/1 = 1.00',
            'Query 2: right answer at rank #2  -> reciprocal = 1/2 = 0.50',
            'Query 3: right answer at rank #5  -> reciprocal = 1/5 = 0.20',
            'Average MRR:  (1.00 + 0.50 + 0.20) / 3 = 0.5667',
          ],
        },
      },
    ],
  },
  {
    slug: 'applications-and-rag',
    number: '08',
    title: 'Real-World Uses: Semantic Search, Hybrid Retrieval & RAG',
    readTime: '8 min read',
    summary:
      'Where text embedding models shine in real products — from Retrieval-Augmented Generation and hybrid search to choosing between 768d, 256d, and 64d in production.',
    sections: [
      {
        heading: 'How embeddings power modern AI systems',
        paragraphs: [
          'Once text lives cleanly on a unit hypersphere, dozens of practical capabilities open up immediately. In Semantic Search, users can ask natural questions without guessing exact database keywords. In Retrieval-Augmented Generation (RAG), embeddings fetch the top relevant paragraphs from private PDFs or documentation so an LLM answers strictly grounded in verified facts instead of guessing.',
          'Teams also rely on embeddings for duplicate detection (spotting reworded support tickets), topic clustering (grouping thousands of user feedback notes automatically), recommendation feeds (finding articles similar to what a reader enjoyed), and semantic caching (returning instant cached answers for slightly rephrased questions).',
        ],
      },
      {
        heading: 'Choosing your Matryoshka dimension in practice',
        paragraphs: [
          'One of the joys of Clarion-E1 is picking vector size per task without retraining. For high-precision legal or scientific search over moderate collections, 768d (or our sweet-spot 512d, which achieved peak 94.7% Recall@10!) keeps full detail. For large-scale RAM-constrained search across hundreds of thousands of chunks, 256d cuts memory by 3x while staying within 1% of full Recall@10. For lightning-fast first-stage retrieval or edge prototypes, 64d shrinks storage 12x while keeping 90.1% Recall@10!',
        ],
        inPlainWords:
          'A classic production pattern combines Era 1 + Era 5: use BM25 (exact keywords) and Clarion-E1 (semantic meaning) side by side in Hybrid Search, fuse their ranked lists cleanly, and optionally pass the top 20 candidates through a Cross-Encoder reranker.',
      },
    ],
  },
  {
    slug: 'engineering-and-serving',
    number: '09',
    title: 'Engineering Clarion-E1: M4 Checks, A100 Run & FastAPI',
    readTime: '7 min read',
    summary:
      'How the repository separates ML research from serving, tracks all 10 logged runs automatically, and supports zero-cost Showcase Mode deployment.',
    sections: [
      {
        heading: 'Verify locally before using a single cloud GPU minute',
        paragraphs: [
          'Good applied science engineering separates experimentation discipline from model size. Before running full training on Google Colab’s NVIDIA A100-SXM4-80GB, every piece of Clarion-E1 was written modularly inside ml/src/embedlab/ and verified locally on an Apple Silicon M4 (16GB RAM): 23 unit tests proving pooling masks, exact L2 norms, loss symmetry, GradCache gradient equivalence, and scheduler curves — followed by a fast local sanity run.',
          'Once local verification passed completely green, the exact same training script ran cleanly in the cloud for 2 epochs (1,952 steps, 39 minutes, bfloat16, batch size 128 in 32-item chunks). Peak VRAM stayed at 2.35 GB, validation loss fell smoothly from 5.36 down to 0.556, and in-batch validation accuracy climbed to 81.4%.',
        ],
      },
      {
        heading: 'Automatic run monitoring & Showcase Mode serving',
        paragraphs: [
          'Every script runs inside a RunMonitor context manager that automatically captures config_snapshot.yaml, process.log, metrics.jsonl, system_telemetry.json, and a readable summary_report.md inside monitoring/runs/, while appending a summary line to monitoring/ledger.jsonl. All 10 chronological runs remain inspectable inside our Run Monitor page.',
          'For serving, FastAPI exposes clean /api/v1 endpoints with lazy model loading on local Apple MPS/CPU. Setting LIVE_INFERENCE_ENABLED=false activates Showcase Mode so public low-RAM deployments can serve all Benchmarks, 2D Vector Space geometry, the 9-chapter Handbook, and all 10 Run Reports cleanly without loading model weights into memory.',
        ],
      },
    ],
  },
];
