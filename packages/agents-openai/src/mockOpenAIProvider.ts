import { Model, ModelProvider, Usage } from '@openai/agents-core';
import type { ModelRequest, ModelResponse, StreamEvent } from '@openai/agents-core';

export type MockOpenAIProviderOptions = {
  /** A fixed text response to return for every request. */
  defaultResponse?: string;
  /** Whether the mock provider should emulate Responses-style behavior. */
  useResponses?: boolean;
  /** Number of streamed output chunks when using streamed responses. */
  responseChunks?: number;
  /** Override how the mock response is generated. */
  responseGenerator?: (request: ModelRequest) => string;
};

function resolveInputText(input: string | unknown): string {
  if (typeof input === 'string') {
    return input;
  }
  try {
    return JSON.stringify(input);
  } catch {
    return String(input);
  }
}

function buildMockOutput(reply: string): ModelResponse['output'] {
  return [
    {
      type: 'message',
      id: 'mock-response',
      role: 'assistant',
      status: 'completed',
      content: [
        {
          type: 'output_text',
          text: reply,
        },
      ],
      providerData: { mocked: true },
    },
  ];
}

function buildResponseDoneEvent(responseId: string, reply: string): StreamEvent {
  return {
    type: 'response_done',
    response: {
      id: responseId,
      usage: {
        requests: 1,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        inputTokensDetails: { cached_tokens: 0 },
        outputTokensDetails: { reasoning_tokens: 0 },
      },
      output: buildMockOutput(reply),
    },
  } as StreamEvent;
}

class MockOpenAIModel implements Model {
  #model: string;
  #responseChunks: number;
  #responseGenerator: (request: ModelRequest) => string;

  constructor(
    model: string,
    options: MockOpenAIProviderOptions = {},
  ) {
    this.#model = model;
    this.#responseChunks = Math.max(1, options.responseChunks ?? 1);
    this.#responseGenerator =
      options.responseGenerator ??
      ((request) => {
        const inputText = resolveInputText(request.input);
        return options.defaultResponse ??
          `Mock response from ${model} for input: ${inputText}`;
      });
  }

  async getResponse(request: ModelRequest): Promise<ModelResponse> {
    const reply = this.#responseGenerator(request);
    return {
      usage: new Usage({
        requests: 1,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      }),
      output: buildMockOutput(reply),
      responseId: `mock-${Date.now()}`,
      providerData: { model: this.#model, mocked: true },
    };
  }

  async *getStreamedResponse(
    request: ModelRequest,
  ): AsyncIterable<StreamEvent> {
    const reply = this.#responseGenerator(request);
    const responseId = `mock-${Date.now()}`;
    yield { type: 'response_started' } as StreamEvent;

    const chunkSize = Math.max(1, Math.ceil(reply.length / this.#responseChunks));
    for (let offset = 0; offset < reply.length; offset += chunkSize) {
      yield {
        type: 'output_text_delta',
        delta: reply.slice(offset, offset + chunkSize),
      } as StreamEvent;
    }

    yield buildResponseDoneEvent(responseId, reply);
  }
}

export class MockOpenAIProvider implements ModelProvider {
  #options: MockOpenAIProviderOptions;

  constructor(options: MockOpenAIProviderOptions = {}) {
    this.#options = options;
  }

  async getModel(modelName?: string) {
    const model = modelName ?? 'mock-model';
    return new MockOpenAIModel(model, this.#options);
  }
}
