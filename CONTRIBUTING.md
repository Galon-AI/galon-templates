# Contributing

Thank you for improving the Galon templates. Each template should deploy from one sentence given to an AI assistant connected to the [Galon MCP server](https://github.com/Galon-AI/galon-mcp).

## Add or change a template

1. One folder per template, with a `README.md` that gives the sentence to paste in your AI and the terminal alternative.
2. Keep the files that get deployed apart from the tools that deploy them. A static site folder holds only web files (HTML, CSS, JavaScript, images) and its README; deploy scripts live in [`tools/`](tools).
3. No dependency when possible: Node 20 or later and the standard library.
4. Scripts read a key from `GALON_API_KEY` and ask for a **test** key with the smallest permissions they need.
5. Test it: deploy it once from your AI or from the terminal, and say in the pull request what you ran and what you got.

## Report a problem

- A template does not deploy: open a [bug report](https://github.com/Galon-AI/galon-templates/issues/new?template=bug_report.yml) with the exact error code and message.
- A question about your account or a deploy: use [cloud.galon.ai/support](https://cloud.galon.ai/support).
- A security issue: report it privately, see [SECURITY.md](SECURITY.md).

## Rules for every pull request

- Public text is in English, in short sentences.
- Never include an API key, a token, a password or a private preview link, even in a screenshot or a log.
- By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).
