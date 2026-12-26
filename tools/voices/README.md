# Voices, crying and instruments

Makes everything in `audio/` and `src/voicedata.js`. Only needed when spoken words, voices or instruments change.

1. `pip install sherpa-onnx numpy scipy pyworld "setuptools<80" lameenc`, and `fluidsynth` with `fluid-soundfont-gm` (Ubuntu packages).
2. Make a work folder `W` and unpack `kokoro-multi-lang-v1_0.tar.bz2` (sherpa-onnx releases, `tts-models`) into `W/model`.
3. `./build.sh`, then `node tools/voices/list.js W/list.json`: every line that needs a clip.
4. `python score.py W` (instruments), `python cry.py W` (crying), `python make.py W` (records what is new, packs everything).
5. `./build.sh`, `node tests/t51.js`.

`make.py`: the table `V` says who sounds how. `words.txt` adds words the voice model doesn't know (it leaves them out silently, so watch for "OOV" in its output).

The voices are computer voices, no real person was recorded or copied: Kokoro 82M (Apache 2.0). Instruments: Fluid R3 (MIT, Frank Wen).
