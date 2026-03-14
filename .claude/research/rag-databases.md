# RAG Databases for Russian Legal Domain

## Sources

### RusLawOD
- 281K texts of federal legislation (open data)
- Formats: XML, CONLL-U
- Available on GitHub + HuggingFace
- Best starting point for RAG — clean, structured, free

### pravo.gov.ru
- Official government legal acts portal
- Free API for metadata/catalog queries
- Open data section with structured datasets

### sudact.ru
- Largest free court decisions database in Russia
- No API available
- Scraping possible but protected by CAPTCHAs

### kad.arbitr.ru
- Arbitration court cases
- No official API
- Third-party APIs available:
  - **CyberJustice** — unified court API (paid)
  - **DaMIA** — arbitration data (paid)
  - **Parser-API** — JSON format (paid)

### КонсультантПлюс
- Market leader (~70% share among lawyers)
- No API, fully closed ecosystem
- Not viable for integration

### Гарант
- REST API exists: api.garant.ru (OAuth 2.0)
- Requires paid subscription
- Only major legal DB with an actual API

## Recommended Strategy

1. Start with **RusLawOD** as the base corpus for federal legislation
2. Add **Supreme Court guidance** (постановления Пленума, обзоры практики)
3. Integrate **arbitration practice** via third-party APIs as needed

## Embedding Models

- **paraphrase-multilingual-mpnet-base-v2** — good multilingual baseline, well-tested with Russian
- **BGE-M3** — newer, strong multilingual performance, supports dense + sparse + colbert retrieval
