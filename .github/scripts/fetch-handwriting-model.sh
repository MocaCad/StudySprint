#!/usr/bin/env bash
# Downloads the open-source handwriting reader (TrOCR small, handwritten; MIT licence, ONNX
# export by Xenova for transformers.js) so the website can serve it from its own domain.
# Usage: fetch-handwriting-model.sh <dest-dir>   → <dest-dir>/trocr-small-handwritten/...
set -euo pipefail
DEST="$1/trocr-small-handwritten"
BASE="https://huggingface.co/Xenova/trocr-small-handwritten/resolve/main"
mkdir -p "$DEST/onnx"
for f in config.json generation_config.json preprocessor_config.json tokenizer.json tokenizer_config.json \
         onnx/encoder_model_quantized.onnx onnx/decoder_model_merged_quantized.onnx; do
  if [ ! -s "$DEST/$f" ]; then
    echo "fetching $f"
    curl -fsSL --retry 4 --retry-delay 3 -o "$DEST/$f" "$BASE/$f"
  fi
done
for f in special_tokens_map.json vocab.json merges.txt; do
  [ -s "$DEST/$f" ] || curl -fsSL --retry 2 -o "$DEST/$f" "$BASE/$f" || rm -f "$DEST/$f"
done
ls -la "$DEST" "$DEST/onnx"
