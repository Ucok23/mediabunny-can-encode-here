import './style.css'
import {
  canEncode,
  canEncodeVideo,
  canEncodeAudio,
  VIDEO_CODECS,
  AUDIO_CODECS,
  QUALITY_VERY_LOW,
  QUALITY_LOW,
  QUALITY_MEDIUM,
  QUALITY_HIGH,
  QUALITY_VERY_HIGH,
  Quality
} from 'mediabunny';

// Based on mediabunny.d.ts
type VideoCodec = typeof VIDEO_CODECS[number];
type AudioCodec = typeof AUDIO_CODECS[number];
const ALL_CODECS = [...VIDEO_CODECS, ...AUDIO_CODECS];
type MediaCodec = VideoCodec | AudioCodec;

const BITRATE_QUALITIES: Record<string, Quality | undefined> = {
  'Default': undefined,
  'Very High': QUALITY_VERY_HIGH,
  'High': QUALITY_HIGH,
  'Medium': QUALITY_MEDIUM,
  'Low': QUALITY_LOW,
  'Very Low': QUALITY_VERY_LOW,
};

function populateDropdowns() {
  function populate(id: string, options: readonly string[] | string[]) {
    const select = document.getElementById(id) as HTMLSelectElement;
    if (!select) return;
    select.innerHTML = '';
    options.forEach(option => {
      select.add(new Option(option, option));
    });
  }

  populate('canEncodeCodec', ALL_CODECS);
  populate('videoCodec', VIDEO_CODECS);
  populate('audioCodec', AUDIO_CODECS);
  populate('videoBitrate', Object.keys(BITRATE_QUALITIES));
  populate('audioBitrate', Object.keys(BITRATE_QUALITIES));
}

function setupEventListeners() {
  function getSelectedValue(id: string): string {
    const el = document.getElementById(id) as HTMLSelectElement;
    return el ? el.value : '';
  }

  function getNumberValue(id: string): number | undefined {
    const el = document.getElementById(id) as HTMLInputElement;
    if (!el || el.value === '') return undefined;
    const value = parseInt(el.value, 10);
    return isNaN(value) ? undefined : value;
  }

  async function runCheck(resultId: string, input: object, checkFn: () => Promise<boolean>) {
    const resultEl = document.getElementById(resultId);
    if (!resultEl) return;

    resultEl.textContent = 'Checking...';
    try {
      const result = await checkFn();

      const inputStr = `Input:\n${JSON.stringify(input, null, 2)}`;
      const resultStr = `Result: ${result ? '✅ Can encode' : '❌ Cannot encode'}`;

      resultEl.textContent = `${inputStr}\n\n${resultStr}`;

    } catch (e) {
      resultEl.textContent = `Error: ${(e as Error).message}`;
    }
  }

  document.getElementById('checkCanEncode')?.addEventListener('click', () => {
    const codec = getSelectedValue('canEncodeCodec') as MediaCodec;
    runCheck('canEncodeResult', { codec }, () => canEncode(codec));
  });

  document.getElementById('checkCanEncodeVideo')?.addEventListener('click', () => {
    const codec = getSelectedValue('videoCodec') as VideoCodec;
    const bitrateName = getSelectedValue('videoBitrate') as keyof typeof BITRATE_QUALITIES;

    const options: { width?: number; height?: number; bitrate?: Quality } = {
      width: getNumberValue('videoWidth'),
      height: getNumberValue('videoHeight'),
      bitrate: BITRATE_QUALITIES[bitrateName],
    };

    const displayInput: { codec: VideoCodec, width?: number; height?: number; bitrate?: string } = {
      codec,
      width: options.width,
      height: options.height,
      bitrate: bitrateName,
    };

    // Clean up undefined/default values for display
    Object.keys(displayInput).forEach(key => {
      const k = key as keyof typeof displayInput;
      if (displayInput[k] === undefined || displayInput[k] === 'Default') {
        delete displayInput[k];
      }
    });

    // Clean up undefined values for mediabunny call
    Object.keys(options).forEach(key => {
      const k = key as keyof typeof options;
      if (options[k] === undefined) {
        delete options[k];
      }
    });

    runCheck('canEncodeVideoResult', displayInput, () => canEncodeVideo(codec, options));
  });

  document.getElementById('checkCanEncodeAudio')?.addEventListener('click', () => {
    const codec = getSelectedValue('audioCodec') as AudioCodec;
    const bitrateName = getSelectedValue('audioBitrate') as keyof typeof BITRATE_QUALITIES;

    const options: { numberOfChannels?: number; sampleRate?: number; bitrate?: Quality } = {
      numberOfChannels: getNumberValue('audioChannels'),
      sampleRate: getNumberValue('audioSampleRate'),
      bitrate: BITRATE_QUALITIES[bitrateName],
    };

    const displayInput: { codec: AudioCodec, numberOfChannels?: number; sampleRate?: number; bitrate?: string } = {
      codec,
      numberOfChannels: options.numberOfChannels,
      sampleRate: options.sampleRate,
      bitrate: bitrateName,
    };

    // Clean up undefined/default values for display
    Object.keys(displayInput).forEach(key => {
      const k = key as keyof typeof displayInput;
      if (displayInput[k] === undefined || displayInput[k] === 'Default') {
        delete displayInput[k];
      }
    });

    // Clean up undefined values for mediabunny call
    Object.keys(options).forEach(key => {
      const k = key as keyof typeof options;
      if (options[k] === undefined) {
        delete options[k];
      }
    });

    runCheck('canEncodeAudioResult', displayInput, () => canEncodeAudio(codec, options));
  });
}

populateDropdowns();
setupEventListeners();





