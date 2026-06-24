import { describe, it, expect } from 'vitest';
import { MockOpenAIProvider } from '../src/mockOpenAIProvider';
import type { ModelRequest } from '@openai/agents-core';

describe('MockOpenAIProvider', () => {
  it('returns a mock response with default data', async () => {
    const provider = new MockOpenAIProvider();
    const model = await provider.getModel('test-model');

    const request: ModelRequest = {
      input: 'hi there',
      modelSettings: {},
      tools: [],
      outputType: 'text',
      handoffs: [],
      tracing: false,
    };

    const response = await model.getResponse(request);

    expect(response.output[0].type).toBe('message');
    const assistantMessage = response.output[0] as any;
    expect(assistantMessage.role).toBe('assistant');
    expect(assistantMessage.content[0]).toEqual({ type: 'output_text', text: expect.any(String) });
    expect(response.providerData).toEqual({ model: 'test-model', mocked: true });
    expect(response.responseId).toBeDefined();
    expect(response.usage.totalTokens).toBe(0);
  });

  it('streams a mocked response as text delta followed by done event', async () => {
    const provider = new MockOpenAIProvider({ defaultResponse: 'streamed reply', responseChunks: 3 });
    const model = await provider.getModel('test-model');

    const request: ModelRequest = {
      input: 'hello',
      modelSettings: {},
      tools: [],
      outputType: 'text',
      handoffs: [],
      tracing: false,
    };

    const streamed = [] as Array<any>;
    for await (const event of model.getStreamedResponse(request)) {
      streamed.push(event);
    }

    expect(streamed[0].type).toBe('response_started');
    expect(streamed[streamed.length - 1].type).toBe('response_done');
    expect(streamed.some((event) => event.type === 'output_text_delta')).toBe(true);
  });
});
