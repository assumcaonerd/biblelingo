#!/usr/bin/env python3
"""Cria e confere MP3s independentes das palavras. Requer NumPy e FFmpeg."""

import argparse
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np

AUDIO = Path(__file__).resolve().parents[1] / "frontend/public/sanctuary/audio"
RATE = 24_000
FFMPEG = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-threads", "1"]


def decode(path):
    raw = subprocess.check_output(
        [*FFMPEG, "-i", path, "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"]
    )
    return np.frombuffer(raw, dtype="<f4")


def encode(path, samples):
    # A etiqueta Xing permite ao decodificador remover o atraso e o enchimento do MP3.
    subprocess.run(
        [
            *FFMPEG,
            "-f",
            "f32le",
            "-ar",
            str(RATE),
            "-ac",
            "1",
            "-i",
            "-",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            "-write_xing",
            "1",
            "-map_metadata",
            "-1",
            "-bitexact",
            path,
        ],
        input=samples.tobytes(),
        check=True,
    )


def verify(path, original):
    actual = decode(path)
    # A última janela MP3 pode acrescentar até 47 amostras de silêncio.
    extra = len(actual) - len(original)
    if not 0 <= extra <= 47 or (extra and np.max(np.abs(actual[-extra:])) >= 0.001):
        raise ValueError(f"Duração incorreta em {path.name}")
    if np.max(np.abs(actual)) < 0.01:
        raise ValueError(f"Sem sinal em {path.name}")
    # Compara toda a forma de onda, incluindo o início e o fim das consoantes.
    error = np.mean((actual[: len(original)] - original) ** 2)
    if not error < 0.02 * np.mean(original**2):
        raise ValueError(f"Áudio diferente do banco em {path.name}")


def split_words(directory, check=False):
    clips = json.loads((directory / "words.json").read_text(encoding="utf-8"))
    # Decodifique uma única vez. Recortar o MP3 comprimido pode trazer quadros vizinhos.
    bank = decode(directory / "words.mp3")
    targets = {}
    previous = 0
    for key, clip in sorted(clips.items(), key=lambda item: item[1]["start"]):
        name = re.sub("['’]", "", key.lower())
        if not re.fullmatch("[a-z]+", name) or name in targets:
            raise ValueError(f"Nome de arquivo inválido ou duplicado para {key!r}")
        start, end = (round(clip[field] * RATE) for field in ("start", "end"))
        if not previous <= start < end <= len(bank):
            raise ValueError(f"Intervalo inválido para {key!r}")
        targets[name] = bank[start:end]
        previous = end

    folder = directory / "words"
    if check:
        missing = [name for name in targets if not (folder / f"{name}.mp3").is_file()]
        if missing:
            raise ValueError(f"Faltam as pronúncias de {', '.join(missing)}")
    else:
        folder.mkdir(exist_ok=True)
    created = 0
    for name, samples in targets.items():
        target = folder / f"{name}.mp3"
        if check or target.is_file():
            verify(target, samples)
            continue
        with TemporaryDirectory(dir=directory) as tmp:
            candidate = Path(tmp) / target.name
            encode(candidate, samples)
            verify(candidate, samples)
            candidate.replace(target)
            created += 1
    print(f"{len(targets)} pronúncias verificadas. {created} arquivos criados.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Apenas conferir arquivos existentes")
    split_words(AUDIO, check=parser.parse_args().check)
