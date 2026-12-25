#!/bin/bash
# whisper_kur.sh — sets up a local Whisper (small, CTranslate2 int8) for kelime_saat.py where HuggingFace is blocked.
# The weights come from four npm packages (@skillninja/shortmovie-telop-model-p0..p3, MIT), unpacked as data only
# (npm pack + tar, no install scripts run) and checked against the sha256 below before use.
#   bash tools/whisper_kur.sh            -> model in ~/.cache/ys-whisper/small (or $YS_WHISPER)
set -e
DEST=${YS_WHISPER:-$HOME/.cache/ys-whisper/small}
SHA=ca732cb1379efc49417d028465f543d83a39de2c61f3027678de103dc404ce73
if [ -f "$DEST/model.bin" ] && [ "$(sha256sum "$DEST/model.bin" | cut -d' ' -f1)" = "$SHA" ]; then echo "model ready: $DEST"; else
  TMP=$(mktemp -d); cd "$TMP"
  for i in 0 1 2 3; do npm pack --silent @skillninja/shortmovie-telop-model-p$i@1.0.0 >/dev/null; mkdir p$i; tar -xzf skillninja-shortmovie-telop-model-p$i-1.0.0.tgz -C p$i; done
  mkdir -p "$DEST"
  cat p0/package/model.bin.part0 p1/package/model.bin.part1 p2/package/model.bin.part2 p3/package/model.bin.part3 > "$DEST/model.bin"
  cp p0/package/{tokenizer.json,vocabulary.json,config.json,preprocessor_config.json} "$DEST/"
  [ "$(sha256sum "$DEST/model.bin" | cut -d' ' -f1)" = "$SHA" ] || { echo "CHECKSUM MISMATCH, model removed"; rm -rf "$DEST"; exit 1; }
  cd /; rm -rf "$TMP"; echo "model ready: $DEST"
fi
python3 -c "import faster_whisper" 2>/dev/null || pip install -q --break-system-packages faster-whisper 2>/dev/null || pip install -q faster-whisper
echo "faster-whisper ok"
