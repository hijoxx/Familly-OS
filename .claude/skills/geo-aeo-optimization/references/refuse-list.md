# What to refuse to recommend (GEO / AEO)

If asked to do any of the below, push back and propose a legitimate alternative.

- **Cloaking content for AI bots** — different content served to retrievers than to humans. Detected; brand-damaging.
- **Stuffing the first 200 words with every possible query variation.** Reads like spam, performs worse than a clean direct answer.
- **Fake FAQ schema** with Q&A pairs that aren't on the page. Spam classifier catches it.
- **AI-generated "expert quotes" with invented names.** Trivially detectable; reputational risk; trust collapses.
- **Spamming the same article across 100 mirror domains** for citation multiplication. De-duped by retrievers; flagged by quality systems.
- **Generating thousands of programmatic AI-answer pages with no original data.** More visible to LLM quality filters than to Google's helpful-content classifier.
- **Disallowing all AI crawlers because "they're stealing".** You blocked your own citation pipeline. The training-set genie is already out; what's left is the visibility surface.
- **Buying "AI SEO" tooling that promises guaranteed citations.** No tool can guarantee citations. The fundamentals (entity, first-200-words, citation density, schema) are what move the needle.
- **Stuffing your content with self-citations** to game citation-density signals. LLMs detect cyclic self-citation; trust drops.
- **Writing for engines, not users.** Anything readable only by an embedder fails on the user surface and ultimately on the engine surface too.
