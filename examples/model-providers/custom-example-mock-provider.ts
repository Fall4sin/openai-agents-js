import { z } from 'zod';
import { Agent, Runner, tool, MockOpenAIProvider } from '@openai/agents';

const getWeatherTool = tool({
  name: 'get_weather',
  description: 'Get the weather for a given city.',
  parameters: z.object({ city: z.string() }),
  async execute(input) {
    console.log(`[debug] Getting weather for ${input.city}`);
    return `The weather in ${input.city} is sunny.`;
  },
});

const mockProvider = new MockOpenAIProvider({
  defaultResponse: 'This is a mock response from the local provider.',
  responseChunks: 3,
});

const agent = new Agent({
  name: 'Mock Assistant',
  instructions: 'You are a friendly assistant that responds with the mock provider output.',
  tools: [getWeatherTool],
});

async function main() {
  const runner = new Runner({ modelProvider: mockProvider });
  const result = await runner.run(agent, "What's the weather in New York?");

  console.log('[Final response]');
  console.log(result.finalOutput);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
