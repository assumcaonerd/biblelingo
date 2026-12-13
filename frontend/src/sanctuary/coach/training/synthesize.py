"""Create the synthetic training and holdout utterances in the working directory."""

import json
from pathlib import Path

import onnxruntime as ort
from kokoro_onnx import Kokoro

opts = ort.SessionOptions()
opts.intra_op_num_threads = 2
opts.inter_op_num_threads = 1
session = ort.InferenceSession("kokoro-v1.0.onnx", opts, providers=["CPUExecutionProvider"])
model = Kokoro.from_session(session, "voices-v1.0.bin")
lines = json.loads(Path(__file__).with_name("phonemes.json").read_text(encoding="utf-8"))

for speaker, speed in [
    ("af_sky", 0.94), ("am_eric", 0.91), ("bf_emma", 0.87),
    ("bm_george", 0.90), ("af_heart", 0.87),
]:
    for identifier, phonemes in lines.items():
        audio, sample_rate = model.create(
            phonemes, speaker, speed=speed, is_phonemes=True,
            trim=False, sentence_pause=0.0, clause_pause=0.0,
        )
        assert sample_rate == 24000
        audio.astype("<f4").tofile(f"{speaker}-{identifier}.raw")
