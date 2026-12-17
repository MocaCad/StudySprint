/// <reference lib="webworker" />
/**
 * Handwriting reader, running off the main thread so writing stays smooth.
 *
 * Engine: TrOCR (small, handwritten), an open-source handwriting-recognition model from
 * Microsoft Research (MIT licence), run in the browser by transformers.js (Apache-2.0) on
 * ONNX Runtime Web (MIT). Nothing is sent to a server: the model is downloaded once and kept in
 * the browser's cache, then everything runs on the device.
 */
import { env, pipeline, RawImage, type ImageToTextPipeline } from '@huggingface/transformers';
// bundled with the app, so no CDN is needed (see vite.config.ts)
import ortWasm from 'ort-dist/ort-wasm-simd-threaded.asyncify.wasm?url';

type Msg =
  | { type: 'load'; modelHost: string }
  | { type: 'read'; id: number; lines: { width: number; height: number; data: Uint8ClampedArray }[]; maxTokens: number };

const MODEL = 'trocr-small-handwritten';
let reader: Promise<ImageToTextPipeline> | null = null;

function configure(host: string, template: string) {
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  env.remoteHost = host;
  env.remotePathTemplate = template;
  const onnx = env.backends.onnx as { wasm?: { wasmPaths?: unknown; numThreads?: number } };
  if (onnx.wasm) {
    onnx.wasm.numThreads = 1;
    onnx.wasm.wasmPaths = { wasm: new URL(ortWasm, self.location.href).href };
  }
}

const progress = (p: { status?: string; file?: string; loaded?: number; total?: number }) => {
  if (p.status === 'progress' && p.file && p.total) self.postMessage({ type: 'progress', file: p.file, loaded: p.loaded ?? 0, total: p.total });
};

async function load(modelHost: string): Promise<ImageToTextPipeline> {
  // Our own copy (GitHub Pages) first; the original on Hugging Face if that can't be reached.
  try {
    configure(modelHost, '{model}/');
    return (await pipeline('image-to-text', MODEL, { dtype: 'q8', device: 'wasm', progress_callback: progress })) as ImageToTextPipeline;
  } catch (first) {
    console.warn('[handwriting] own copy failed, trying Hugging Face', first);
    configure('https://huggingface.co/', '{model}/resolve/{revision}/');
    return (await pipeline('image-to-text', `Xenova/${MODEL}`, { dtype: 'q8', device: 'wasm', progress_callback: progress })) as ImageToTextPipeline;
  }
}

self.onmessage = async (e: MessageEvent<Msg>) => {
  const msg = e.data;
  if (msg.type === 'load') {
    reader ??= load(msg.modelHost);
    try { await reader; self.postMessage({ type: 'ready' }); }
    catch (err) { reader = null; self.postMessage({ type: 'error', message: String((err as Error)?.message ?? err) }); }
    return;
  }
  if (msg.type === 'read') {
    try {
      if (!reader) throw new Error('not loaded');
      const pipe = await reader;
      const texts: string[] = [];
      for (const line of msg.lines) {
        const image = new RawImage(line.data, line.width, line.height, 4);
        const out = await pipe(image, { max_new_tokens: msg.maxTokens }) as { generated_text: string }[];
        texts.push((out[0]?.generated_text ?? '').trim());
      }
      self.postMessage({ type: 'result', id: msg.id, texts });
    } catch (err) {
      self.postMessage({ type: 'result', id: msg.id, texts: [], error: String((err as Error)?.message ?? err) });
    }
  }
};
