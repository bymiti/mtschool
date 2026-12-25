import { describe, expect, it } from 'vitest';
import { pickVoice } from './speech-voice.js';

describe('pickVoice', () => {
  it('returns the Vietnamese voice when the device has one', () => {
    const vi = { lang: 'vi-VN', name: 'Linh' };
    expect(pickVoice([{ lang: 'en-US', name: 'Samantha' }, vi])).toEqual({
      status: 'vi',
      voice: vi,
    });
  });

  it.each(['vi', 'vi_VN', 'VI-vn', 'vie-VNM'])('knows the language tag %s', (lang) => {
    expect(pickVoice([{ lang }]).status).toBe('vi');
  });

  it('reports a device whose voices are all foreign', () => {
    const voices = [{ lang: 'de-DE' }, { lang: 'en-US' }, { lang: 'vic-US' }];
    expect(pickVoice(voices)).toEqual({ status: 'no-vi', voice: null });
  });

  it('does not judge an empty list, which may only be late', () => {
    expect(pickVoice([])).toEqual({ status: 'unknown', voice: null });
  });
});
