# Search index

A full-text search index of your own records (products, articles, tickets), with typo tolerance, filters and facets.

[![Deploy to Galon](../.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

**Ask your AI:**

> Create a Galon Search index from products.json and find "blue shoes".

It calls `search_create_index`, `search_add_documents`, then `search_query`.

**Or from a terminal** (a key with `search:write` and `search:query`):

```bash
export GALON_API_KEY="gln_test_..."
node search.mjs "blue shoes"
```

Fields are typed: `text` is searched, `keyword` can be filtered and faceted. Up to 1,000 documents per call; a document with an existing `id` is replaced.
