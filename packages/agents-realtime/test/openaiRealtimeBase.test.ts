

import { OpenAIRealtimeBase } from '../src/openaiRealtimeBase';

describe('OpenAIRealtimeBase', () => {
  let instance: OpenAIRealtimeBase;

  beforeEach(() => {
    instance = new OpenAIRealtimeBase();
  });

  it('should reset history for message items', () => {
    instance.history = [
      { type: 'message', content: 'Hello' }
    ];
    instance.resetHistory();
    expect(instance.history).toEqual([]);
  });

  it('should warn and skip function call items in resetHistory', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    instance.history = [
      { type: 'function_call', name: 'testFunc', arguments: {} }
    ];
    instance.resetHistory();
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('function_call'));
    expect(instance.history).toEqual([]);
    warnSpy.mockRestore();
  });
});
it('sendAudio optionally commits', () => {
  const base = new TestBase();
  const buf = new TextEncoder().encode('a').buffer;
  base.sendAudio(buf, { commit: true });
  expect(base.events[0]).toEqual({
    type: 'input_audio_buffer.append',
    audio: expect.any(String),
  });
  // Check that the audio field is a valid base64 string and decodes to the original buffer
  const audioBase64 = (base.events[0] as any).audio;
  const decoded = Buffer.from(audioBase64, 'base64').toString('utf-8');
  expect(decoded).toBe('a');
  expect(base.events[1]).toEqual({ type: 'input_audio_buffer.commit' });
});
