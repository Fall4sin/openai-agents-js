# OpenAI Agents SDK

The OpenAI Agents SDK is a lightweight yet powerful framework for building multi-agent workflows.

## Installation

```bash
npm install @openai/agents
```

## Local Mock Provider (for development)

`MockOpenAIProvider` is included for local development and CI so you can run examples without an OpenAI API key.

Quick start:

```bash
# from repo root
pnpm -F model-providers start:custom-example-mock-provider
```

This runs `examples/model-providers/custom-example-mock-provider.ts` which uses `MockOpenAIProvider` and prints a deterministic mock response.

If you want to run examples that call the real OpenAI API, set `OPENAI_API_KEY` in your environment first (see repository root README).

## License

MIT
