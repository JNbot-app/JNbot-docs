---
sidebar_position: 8
title: Local AI
description: Run on-device tool selection, structured extraction, embeddings, and custom models in plugins
---

# Local AI

`script.ai` runs on-device AI inside code plugins and actions with no external API key. Models download automatically on first inference and work offline afterward.

Looking to connect an external assistant like Claude or ChatGPT to control JNbot? See [AI assistants (MCP)](../features/ai-assistants.md) instead.

## Tool-calling agents

Create an agent with JSON Schema tool definitions. Call `predict()` to inspect proposed calls without running handlers, or `run()` to validate arguments and execute accepted handlers in order.

```js
const { script } = require("JNbot")

async function main() {
  const agent = script.ai.createAgent({
    tools: [
      {
        name: "set_quantity",
        description: "Set the requested item quantity",
        parameters: {
          type: "object",
          properties: { quantity: { type: "integer", minimum: 1 } },
          required: ["quantity"],
          additionalProperties: false,
        },
        handler: ({ quantity }) => {
          console.log(`Requested quantity: ${quantity}`)
          return { quantity }
        },
      },
    ],
  })

  try {
    const prediction = await agent.predict("Set quantity to 7")
    console.log(prediction.status, prediction.calls)

    const result = await agent.run("Set quantity to 7")
    console.log(result.status, result.results)
    if (result.error) console.error(result.error.message)
  } finally {
    agent.dispose()
  }
}

main()
```

Key behavior to keep in mind:
- Each `predict()` or `run()` is single-turn and stateless (no conversation memory, and handler outputs are not fed back to the model).
- Handlers cannot call `script.ai` recursively while running.
- Never execute `prediction.suppressedCalls`.
- Always call `agent.dispose()` in a `finally` block to release resources and cancel pending work.
- Manage tools dynamically with `agent.setTools(tools)`, `agent.addTool(tool)`, and `agent.removeTool(name)` (changes take effect on the next request).

### Result statuses

- **`predict()` statuses:** `calls` (accepted calls present), `no_match` (no tool matched), `withheld` (calls were suppressed). Includes `calls`, `suppressedCalls`, `modelId`, `toolsetRevision`, `confidence` (nullable), and `reasoning` (`null` unless `{ reasoning: true }`).
- **`run()` statuses:** `completed`, `no_match`, `withheld`, `failed` (check `result.error`), `cancelled`. `results` lists each executed call's name, arguments, and `value` or `error`. Earlier calls are not rolled back if a later call fails, so inspect `results` before retrying.

## Structured extraction

`script.ai.extract(text, schema, options?)` extracts a JSON object matching your schema, or returns `null` if nothing matches. Download, inference, and invalid-output failures reject the promise, so handle errors separately from `null`.

```js
const record = await script.ai.extract("The quantity is 3", {
  type: "object",
  properties: { quantity: { type: "integer", minimum: 1 } },
  required: ["quantity"],
  additionalProperties: false,
})
if (record !== null) console.log(record.quantity)
```

### Supported JSON Schema subset

Root schemas must use `type: "object"`. Nested values support `object`, `array`, `string`, `number`, `integer`, `boolean`, and `null`.

| Scope | Supported keywords |
| --- | --- |
| All types | `type`, `title`, `description`, `enum` |
| Objects | `properties`, `required`, boolean `additionalProperties` |
| Arrays | `items`, `minItems`, `maxItems`, `uniqueItems` |
| Strings | `minLength`, `maxLength`, `pattern` |
| Numbers and integers | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf` |

Unsupported keywords (such as `$ref`, `oneOf`, and `format`) throw an error.

## Embeddings

`script.ai.embed(text, options?)` and `agent.embed(text, options?)` return `{ modelId, values }` for semantic similarity comparisons.

```js
const { modelId, values } = await script.ai.embed("diamond sword")
```

Embeddings require the `"main"` model (`"flash"` rejects with `AI_UNSUPPORTED_FEATURE`). Store `modelId` alongside saved vectors and rebuild them if the model ID changes.

## Models, reasoning, and tool filtering

| Model | Trade-off | Embeddings |
| --- | --- | --- |
| `"main"` (default) | Higher accuracy | Supported |
| `"flash"` | Faster and lower memory | Not supported |

Pass `model` to `createAgent()`, `extract()`, or `embed()`. You can also pass a direct HTTPS `modelUrl` pointing to a Needle 3 compatible `.cact` file (cached per URL on first inference, and requires external network permission for AI-created plugins).

### Request options

| Option | Supported on | Default |
| --- | --- | --- |
| `signal` | All methods | None (pass `AbortController.signal` to cancel). |
| `timeoutMs` | All methods | `120000` (includes initial download time). |
| `maxNewTokens` | `predict`, `run`, `extract` | `512` per completion. |
| `reasoning` | `predict`, `run`, `extract` | `false`. When `true`, generates reasoning before calls (counts toward `maxNewTokens`). |
| `toolFilterThreshold` | `predict`, `run`, `extract` | Disabled. Finite number from `-1` to `1` (`main` only, bypassed on `flash`). Keeps tools meeting cosine similarity against the input. |

:::tip Best practices
- Write concrete, distinct tool descriptions so the model separates similar actions reliably.
- Calibrate `toolFilterThreshold` on real server messages before relying on it. Similarity alone cannot reliably separate buying from selling, negation, or exact prices.
- Local models work best with English text and require a supported build (Desktop, Android ARM64, or iOS). Unsupported Android architectures return `AI_UNSUPPORTED_PLATFORM`.
:::
