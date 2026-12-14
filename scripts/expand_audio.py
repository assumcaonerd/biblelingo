#!/usr/bin/env python3
"""Renderiza apenas versículos novos. Requer o ambiente de produção de áudio, fora da API."""

import argparse
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "frontend/public/sanctuary/audio"
RATE = 24000
# Flexões ausentes no Misaki e pronúncias usadas na leitura americana.
PHONES = {
    "a": "ə",
    "an": "ən",
    "of": "əv",
    "to": "tə",
    "so": "sˈO",
    "herbs": "ˈɜɹbz",
    "seeds": "sˈidz",
    "yielded": "jˈildᵻd",
    "stars": "stˈɑɹz",
    "years": "jˈɪɹz",
    "seasons": "sˈizᵊnz",
    "signs": "sˈInz",
    "birds": "bˈɜɹdz",
    "creatures": "kɹˈiʧəɹz",
    "swarmed": "swˈɔɹmd",
    "moves": "mˈuvz",
    "moveth": "mˈuvəθ",
    "things": "θˈɪŋz",
    "animals": "ˈænəmᵊlz",
    "creeps": "kɹˈips",
    "creepeth": "kɹˈipəθ",
    "let’s": "lˈɛts",
    "bears": "bˈɛɹz",
}
# Cada entrada é uma tomada da palavra isolada. Não altera os fonemas do versículo.
CLIPS = {
    "after": ("ˈæftəɹ.", 0.95),
    "forth": ("fˈɔɹθ.", 0.95),
    "herb": ("ˈɜɹb!", 0.95),
    "herbs": ("ˈɜɹbz.", 0.9),
    "seed": (".sˈid.", 0.95),
    "whose": ("hˈuz.", 0.95),
    "their": ("ðˈɛɹ.", 0.84),
    "tree": ("tɹˈi.", 0.84),
    "yield": ("jˈild", 0.9),
}
# Recortes conferidos onde o sintetizador perdeu consoantes no modo isolado.
EXCERPTS = {
    "seeds": ("genesis-web-11.mp3", 4.365, 5.010),
    "fruit": ("genesis-web-11.mp3", 5.165, 5.535),
    "brought": ("genesis-kjv-12.mp3", 0.855, 1.165),
}


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def dump(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8"
    )


def phones(lexicon, token):
    value = lexicon.get(token, lexicon.get(token.title()))
    if not value:
        raise ValueError(f"Falta pronúncia para {token!r}. Atualize PHONES.")
    return value["DEFAULT"] if isinstance(value, dict) else value


def sentence(lexicon, text, track):
    parts = text.lower().replace("“", "").replace("”", "").split()
    result = []
    for i, part in enumerate(parts):
        token = part.rstrip(".,;:")
        value = phones(lexicon, token)
        if (
            token == "the"
            and i + 1 < len(parts)
            and not parts[i + 1].startswith(tuple("aeiou") + ("herb",))
        ):
            value = "ðə"
        # Uma pequena pausa entre sujeito e verbo ajuda a distinguir earth e grass.
        if track in {"genesis-kjv-11", "genesis-kjv-12"} and token == "earth" and i < 10:
            value += ","
        result.append(value + part[len(token) :])
    return " ".join(result)


def prepare(data, head, tail):
    # Janelas de 5 ms. Reserve 20 ms para fades em ambas as pontas.
    rms = np.sqrt((data.reshape(-1, 120) ** 2).mean(axis=1))
    active = np.flatnonzero(rms > 0.003)
    start = max(0, active[0] - head)
    end = min(len(rms), active[-1] + 1 + tail)
    out = data[start * 120 : end * 120].copy()
    out *= min(0.092 / np.sqrt(np.mean(rms[active] ** 2)), 0.82 / np.max(abs(out)))
    out[:480] *= np.linspace(0, 1, 480)
    out[-480:] *= np.linspace(1, 0, 480)
    return out, start * 0.005, (active[0] - start) * 0.005, (active[-1] - start) * 0.005


def sec(value):
    return round(float(value), 3)


def peaks(data, count):
    p = np.array([np.max(np.abs(d)) for d in np.array_split(data, count)])
    return [sec(x) for x in np.power(p / p.max(), 0.64)]


def encode(path, signal):
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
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
            "80k",
            "-write_xing",
            "1",
            path,
        ],
        check=True,
        input=signal.astype("f").tobytes(),
    )


def decode(path):
    data = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", path, "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"]
    )
    return np.frombuffer(data, dtype="f")


def render(model, voice, ph, speed):
    data, sr, timing = model.create_timed(
        ph, voice, speed=speed, trim=False, is_phonemes=True, sentence_pause=0.0, clause_pause=0.0
    )
    if sr != RATE or len(timing) != len(ph):
        raise ValueError(f"Síntese desalinhada: {ph}")
    return data, timing


def verse(model, voice, ph, text, path):
    data, timing = render(model, voice, ph, 0.8)
    out, trim, first, last = prepare(data, 32, 80)
    edges = [
        (timing[m.start()].start, timing[m.end() - 1].end) for m in re.finditer(r"[^ .,;:]+", ph)
    ]
    if len(edges) != len(text.split()):
        raise ValueError(f"Contagem divergente em {path.stem}")
    starts = [sec(first)]
    ends = []
    for (_, end), (start, _) in zip(edges, edges[1:], strict=False):
        begin = start - trim - 0.09
        starts.append(sec(begin))
        ends.append(sec(end - trim - 0.04 if start - end > 0.12 else begin))
    ends.append(sec(last + 0.03))
    encode(path, out)
    decoded = decode(path)
    previous = 0.0
    if len(decoded) != len(out):
        raise ValueError(f"Duração divergente em {path.stem}")
    for s, e in zip(starts, ends, strict=True):
        if (
            not previous <= s < e <= len(decoded) / RATE
            or np.max(abs(decoded[int(s * RATE) : int(e * RATE)])) < 0.01
        ):
            raise ValueError(f"Sinal ou tempo inválido em {path.stem} no instante {s}")
        previous = e
    return dict(duration=sec(len(out) / RATE), starts=starts, ends=ends, peaks=peaks(out, 100))


def sprite(model, voice, lexicon, words, folder, cache):
    index = load(AUDIO / "words.json")
    added = sorted(set(words) - index.keys())
    if not added:
        return
    # O banco anterior já tem a pausa final de 350 ms. Se houver matrizes PCM,
    # reconstrua o trecho original para evitar perdas a cada nova compressão.
    old = decode(AUDIO / "words.mp3").copy()
    if all((cache / f"{key}.npy").exists() for key in index):
        old.fill(0)
    for key, clip in index.items():
        source = cache / f"{key}.npy"
        if source.exists():
            part = prepare(np.load(source), 24, 30)[0]
            start = round(clip["start"] * RATE)
            if peaks(part, 48) != clip["peaks"] or start + len(part) != round(clip["end"] * RATE):
                raise ValueError(f"Cache diferente da tomada publicada: {key}")
            old[start : start + len(part)] = part
    parts = [old]
    offset = len(old)
    for key in added:
        ph = phones(lexicon, key)
        if "ˈ" not in ph:
            ph = ph.replace("ˌ", "ˈ")
        if "ˈ" not in ph:
            ph = "ˈ" + ph
        sound, speed = CLIPS.get(key, (ph + ".", 0.87))
        if key in EXCERPTS:
            file, start, end = EXCERPTS[key]
            recording = folder / file
            raw = decode(recording if recording.exists() else AUDIO / file)
            segment = raw[round(start * RATE) : round(end * RATE)].copy()
            segment[:240] *= np.linspace(0, 1, 240)
            segment[-240:] *= np.linspace(1, 0, 240)
            data = np.pad(segment, (3600, 4200))
        else:
            speaker = model.voices["am_michael"] if key == "whose" else voice
            data, _ = render(model, speaker, sound, speed)
        out = prepare(data, 24, 30)[0]
        np.save(cache / f"{key}.npy", data)
        index[key] = dict(
            start=sec(offset / RATE), end=sec((offset + len(out)) / RATE), peaks=peaks(out, 48)
        )
        parts.extend([out, np.zeros(8400, dtype="f")])
        offset += len(out) + 8400
    encode(folder / "words.mp3", np.concatenate(parts))
    dump(folder / "words.json", index)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets", type=Path, required=True)
    parser.add_argument("--book", choices=["genesis", "psalms"], default="genesis")
    args = parser.parse_args()
    assets = args.assets
    sample = load(ROOT / f"data/{args.book}_sample.json")
    web = [v["value"].strip() for v in sample if v["type"] == "paragraph text"]
    kjv = load(ROOT / f"frontend/src/sanctuary/content/{args.book}-kjv.json")
    if len(web) != len(kjv):
        parser.error("WEB e KJV precisam cobrir os mesmos versículos")
    lexicon = load(assets / "gold.json") | PHONES
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(
        str(assets / "timed.onnx"), options, providers=["CPUExecutionProvider"]
    )
    model = Kokoro.from_session(session, str(assets / "voices.bin"))
    voice = 0.7 * model.voices["am_michael"] + 0.3 * model.voices["am_onyx"]
    cache = assets / "dict"
    cache.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=AUDIO) as tmp:
        folder = Path(tmp)
        words = set()
        for version, lines in [("web", web), ("kjv", kjv)]:
            name = f"{args.book}-{version}"
            tracks = load(AUDIO / f"{name}.json")
            if len(tracks) > len(lines):
                parser.error(f"O catálogo {name} contém menos versículos do que o áudio existente")
            for i, line in enumerate(lines[len(tracks) :], len(tracks) + 1):
                key = f"{name}-{i}"
                ph = sentence(lexicon, line, key)
                print("Gerando", key, flush=True)
                tracks.append(verse(model, voice, ph, line, folder / f"{key}.mp3"))
                words.update(w.lower().strip('.,:;"“”') for w in line.split())
            dump(folder / f"{name}.json", tracks)
        sprite(model, voice, lexicon, words, folder, cache)
        for path in folder.iterdir():
            path.replace(AUDIO / path.name)


if __name__ == "__main__":
    main()
