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
# Estes capítulos já têm URLs públicas sem o número do capítulo.
LEGACY_CHAPTERS = {"genesis": 1, "psalms": 23}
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
    "days": "dˈAz",
    "years": "jˈɪɹz",
    "seasons": "sˈizᵊnz",
    "signs": "sˈInz",
    "waters": "wˈɔTəɹz",
    "created": "kɹiˈATᵻd",
    "seas": "sˈiz",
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
    "god’s": "ɡˈɑdz",
    "bears": "bˈɛɹz",
    "heavens": "hˈɛvᵊnz",
    "ended": "ˈɛndᵻd",
    "finished": "fˈɪnɪʃt",
    "rested": "ɹˈɛstᵻd",
    "sanctified": "sˈæŋktəfˌId",
    # Em Gênesis 2:7, “breathed” é o passado de “breathe”, com /i/ e /ð/.
    "breathed": "bɹˈiðd",
    "caused": "kˈɔzd",
    "formed": "fˈɔɹmd",
    "generations": "ʤˌɛnəɹˈAʃənz",
    "nostrils": "nˈɑstɹᵊlz",
    "watered": "wˈɔTəɹd",
    "went": "wˈɛnt",
    "bringeth": "bɹˈɪŋəθ",
    "doesn’t": "dˈʌzənt",
    "lord’s": "lˈɔɹdz",
    "meditates": "mˈɛdətˌAts",
    "planted": "plˈæntᵻd",
    "rivers": "ɹˈɪvəɹz",
    "scoffers": "skˈɔfəɹz",
    "sinners": "sˈɪnəɹz",
    "sitteth": "sˈɪtəθ",
    "standeth": "stˈændəθ",
    "streams": "stɹˈimz",
    "walketh": "wˈɔkəθ",
    "drives": "dɹˈIvz",
    "driveth": "dɹˈIvəθ",
    "knows": "nˈOz",
    "dwells": "dwˈɛlz",
    "dwelleth": "dwˈɛlɪθ",
    "feathers": "fˈɛðəɹz",
    "shalt": "ʃˈælt",
    "wings": "wˈɪŋz",
    "eyes": "ˈIz",
    "flieth": "flˈIɪθ",
    "walks": "wˈɔks",
    "wastes": "wˈAsts",
    "wasteth": "wˈAstɪθ",
}
# Em Salmo 1:1 o adjetivo tem duas sílabas. Em Gênesis o verbo mantém /blɛst/.
BLESSED_ADJECTIVE = "blˈɛsɪd"
# Cada entrada é uma tomada da palavra isolada. Não altera os fonemas do versículo.
CLIPS = {
    "stars": ("stˈɑɹz!", 0.9),
    "after": ("ˈæftəɹ.", 0.95),
    "forth": ("fˈɔɹθ.", 0.95),
    "fourth": ("fˈɔɹθ.", 0.95),
    "herb": ("ˈɜɹb!", 0.95),
    "herbs": ("ˈɜɹbz.", 0.9),
    "seed": (".sˈid.", 0.95),
    "set": ("ɡˈɑd, sˈɛt.", 0.88),
    "whose": ("hˈuz.", 0.95),
    "their": ("ðˈɛɹ.", 0.84),
    "tree": ("tɹˈi.", 0.84),
    "yield": ("jˈild", 0.9),
    "abound": ("əbˈWnd.", 0.95),
    "moves": ("mˈuvz.", 0.95),
    "sea": ("sˈi.", 0.95),
    "beast": ("bˈist.", 0.95),
    "creeping": ("kɹˈipɪŋ.", 0.95),
    "dominion": ("dəmˈɪnjən.", 0.95),
    "have": ("hˈæv.", 0.95),
    "let’s": ("ɡˈɑd, lˈɛts.", 0.84),
    "male": ("mˈAl.", 0.95),
    "our": ("ˈWəɹ.", 0.95),
    "us": ("ɡˈɑd, ˈʌs.", 0.84),
    "had": (".hˈæd.", 0.95),
    "ended": (".ˈɛndᵻd.", 0.95),
    "holy": ("hˈOli.", 0.95),
    "rested": ("ɹˈɛstᵻd!", 0.9),
    "seventh": ("sˈɛvənθ.", 0.95),
    "vast": ("vˈæst.", 0.84),
    "breathed": ("bɹˈiðd.", 0.95),
    "field": ("fˈild.", 0.95),
    "history": ("hˈɪstəɹi.", 0.95),
    "rain": ("ɹˈAn.", 0.95),
    "these": ("ðˈiz.", 0.95),
    "this": ("ðˈɪs.", 0.95),
    "till": ("tˈɪl.", 0.95),
    "up": ("ɡˈɑd, ˈʌp.", 0.84),
    "watered": ("wˈɔTəɹd.", 1.0),
    "went": ("wˈɛnt.", 0.95),
    "whole": ("hˈOl.", 0.95),
    "by": ("bˈI.", 0.95),
    "doeth": ("dˈuəθ.", 1.0),
    "doth": ("dˈʌθ.", 0.84),
    "leaf": ("ɡˈɑd, lˈif.", 0.95),
    "produces": ("pɹədˈusᵻz.", 0.95),
    "scoffers": ("skˈɔfəɹz.", 1.0),
    "season": ("sˈizᵊn.", 0.95),
    # O /t/ bem marcado no fim distingue “seat” de “seed”.
    "seat": ("ɡˈɑd, sˈitt.", 0.88),
    "sinners": ("ɡˈɑd, sˈɪnəɹz.", 0.84),
    "sit": ("ɡˈɑd, sˈɪt.", 0.84),
    "sitteth": ("ɡˈɑd, sˈɪtəθ.", 0.84),
    "walketh": ("wˈɔkəθ.", 0.95),
    "abide": ("əbˈId.", 0.95),
    "faithfulness": ("fˈAθfəlnəs.", 0.95),
    "fortress": ("ɡˈɑd, fˈɔɹtɹəs.", 0.88),
    "pestilence": ("ɡˈɑd, pˈɛstələns.", 0.88),
    "say": ("sˈA.", 0.95),
    "secret": ("ɡˈɑd, sˈikɹət.", 0.95),
    "shield": (".ʃˈild.", 0.95),
    "take": ("ɡˈɑd, tˈAk.", 0.95),
    "thee": ("ɡˈɑd, ðˈi.", 0.84),
    "whom": ("ɡˈɑd, hˈum.", 0.88),
    # Uma pausa longa evita ligar o /d/ de apoio à vogal inicial do cartão.
    "arrow": ("ɡˈɑd. ˈɛɹO.", 0.95),
    "at": ("ɡˈɑd. ˈætt.", 0.95),
    "eyes": ("ɡˈɑd. ˈIz.", 0.90),
    "fall": ("ɡˈɑd. fˈɔl.", 0.95),
    "flieth": ("ɡˈɑd. flˈIɪθ.", 0.84),
    "see": ("ɡˈɑd. sˈi.", 0.84),
    "terror": ("ɡˈɑd. tˈɛɹəɹ.", 0.95),
    "thine": ("ɡˈɑd. ðˈIn.", 0.84),
    "wastes": ("ɡˈɑd. wˈAsts.", 0.84),
    "wasteth": ("ɡˈɑd. wˈAstɪθ.", 0.84),
}
# Nas tomadas com “God” remova a palavra de apoio e preserve o início do cartão.
CLIP_STARTS = {
    "set": 0.840,
    "let’s": 0.835,
    "us": 0.910,
    "up": 0.925,
    "leaf": 0.765,
    "seat": 0.810,
    "sinners": 0.855,
    "sit": 0.845,
    "sitteth": 0.865,
    "fortress": 0.875,
    "pestilence": 0.895,
    "secret": 0.785,
    "take": 0.785,
    "thee": 0.865,
    "whom": 0.810,
    "arrow": 0.795,
    "at": 0.795,
    "eyes": 0.870,
    "fall": 0.795,
    "flieth": 0.920,
    "see": 0.920,
    "terror": 0.795,
    "thine": 0.920,
    "wastes": 0.895,
    "wasteth": 0.895,
}

# Recortes conferidos onde o sintetizador perdeu consoantes no modo isolado.
EXCERPTS = {
    "seasons": ("genesis-kjv-14.mp3", 8.910, 9.815),
    "signs": ("genesis-kjv-14.mp3", 7.710, 8.555),
    "seeds": ("genesis-web-11.mp3", 4.365, 5.010),
    "fruit": ("genesis-web-11.mp3", 5.165, 5.535),
    "brought": ("genesis-kjv-12.mp3", 0.855, 1.165),
    "hath": ("genesis-kjv-20.mp3", 5.645, 5.965),
    "fill": ("genesis-web-22.mp3", 4.490, 4.870),
    "fifth": ("genesis-web-23.mp3", 2.550, 3.060),
    "creeps": ("genesis-web-25.mp3", 7.650, 8.100),
    "creepeth": ("genesis-kjv-25.mp3", 7.350, 7.945),
    "air": ("genesis-kjv-26.mp3", 10.035, 10.540),
    "fish": ("genesis-web-26.mp3", 6.780, 7.190),
    "image": ("genesis-web-26.mp3", 2.420, 3.010),
    "meat": ("genesis-kjv-30.mp3", 11.755, 12.245),
    "sixth": ("genesis-web-31.mp3", 7.515, 8.065),
    "finished": ("genesis-2-kjv-1.mp3", 2.130, 2.865),
    "host": ("genesis-2-kjv-1.mp3", 3.780, 4.290),
    "mist": ("genesis-2-web-6.mp3", 0.405, 0.880),
    "standeth": ("psalms-1-kjv-1.mp3", 5.690, 6.415),
    "meditates": ("psalms-1-web-2.mp3", 3.930, 4.680),
    "streams": ("psalms-1-web-3.mp3", 2.435, 3.030),
    "chaff": ("psalms-1-kjv-4.mp3", 3.210, 3.720),
    "judgment": ("psalms-1-web-5.mp3", 2.820, 3.905),
    "knoweth": ("psalms-1-kjv-6.mp3", 0.915, 1.450),
    "trust": ("psalms-91-kjv-2.mp3", 6.685, 7.315),
}


PLURAL_ENDINGS = {
    "genesis-web-14": [(9.230, 9.330), (10.900, 11.065)],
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
        if track in {"psalms-1-web-1", "psalms-1-kjv-1"} and token == "blessed":
            value = BLESSED_ADJECTIVE
        if (
            token == "the"
            and i + 1 < len(parts)
            and not parts[i + 1].startswith(tuple("aeiou") + ("herb",))
        ):
            value = "ðə"
        # Uma pequena pausa entre sujeito e verbo ajuda a distinguir earth e grass.
        if track in {"genesis-kjv-11", "genesis-kjv-12"} and token == "earth" and i < 10:
            value += ","
        # Realce o /t/ antes de “of” para distinguir “plant” de “plan”.
        if track in {"genesis-2-web-5", "genesis-2-kjv-5"} and token == "plant":
            value += "t"
        punctuation = part[len(token) :]
        # A pausa depois de “night” separa as duas orações da KJV.
        if track == "genesis-kjv-16" and token == "night":
            punctuation = "."
        result.append(value + punctuation)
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
    # Uma leitura ligeiramente mais lenta separa “day and over” na WEB.
    speed = 0.79 if path.stem == "genesis-web-18" else 0.8
    data, timing = render(model, voice, ph, speed)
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
    # Dê relevo ao /z/ dos plurais no fim de cada grupo de sentido.
    for start, end in PLURAL_ENDINGS.get(path.stem, ()):
        tail = out[round(start * RATE) : round(end * RATE)]
        gain = np.full(len(tail), 2.5)
        gain[:240] = np.linspace(1, 2.5, 240)
        gain[-240:] = np.linspace(2.5, 1, 240)
        tail *= gain
    if path.stem == "genesis-web-16":
        # Use a mesma pronúncia de “stars” no fim da leitura e no cartão.
        offset = 8.55
        prefix = out[: round(offset * RATE)].copy()
        prefix[-240:] *= np.linspace(1, 0, 240)
        clip, _ = render(model, voice, *CLIPS["stars"])
        final, _, onset, finish = prepare(clip, 24, 80)
        out = np.concatenate([prefix, final])
        ends[-2] = offset
        starts[-1] = sec(offset + onset)
        ends[-1] = sec(offset + finish + 0.03)
    encode(path, out)
    decoded = decode(path)
    previous = 0.0
    # FFmpeg pode deixar até 47 amostras de silêncio do último quadro MP3.
    extra = len(decoded) - len(out)
    if not 0 <= extra <= 47 or (extra and np.max(abs(decoded[-extra:])) >= 0.001):
        raise ValueError(f"Duração divergente em {path.stem}")
    for s, e in zip(starts, ends, strict=True):
        if (
            not previous <= s < e <= len(decoded) / RATE
            or np.max(abs(decoded[int(s * RATE) : int(e * RATE)])) < 0.01
        ):
            raise ValueError(f"Sinal ou tempo inválido em {path.stem} no instante {s}")
        previous = e
    return dict(duration=sec(len(decoded) / RATE), starts=starts, ends=ends, peaks=peaks(out, 100))


def preserve_sprite(folder, original):
    """Sem o cache PCM, copie os quadros do banco publicado até a pausa final."""
    # MP3 a 24 kHz tem 576 amostras por quadro. O corte fica no meio dos 350 ms
    # de silêncio. Use o mesmo limite exato para a saída e a entrada do concat.
    cut_ms = (len(original) // 576 - 8) * 24
    bank = folder / "words.mp3"
    with TemporaryDirectory(dir=folder) as tmp:
        listing = Path(tmp) / "audio.ffconcat"
        listing.write_text(
            f"file '../../words.mp3'\noutpoint {cut_ms}ms\n"
            f"file '../words.mp3'\ninpoint {cut_ms}ms\n",
            encoding="utf8",
        )
        result = Path(tmp) / "joined.mp3"
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                listing,
                "-c:a",
                "copy",
                result,
            ],
            check=True,
        )
        joined = decode(result)
        end = len(original)
        if not np.array_equal(joined[: end - 8400], original[:-8400]) or not np.array_equal(
            joined[end:], decode(bank)[end:]
        ):
            raise ValueError("O corte do banco deve preservar as gravações e seus tempos.")
        result.replace(bank)


def sprite(model, voice, lexicon, words, folder, cache):
    index = load(AUDIO / "words.json")
    added = sorted(set(words) - index.keys())
    if not added:
        return
    # O banco anterior já tem a pausa final de 350 ms. Se houver matrizes PCM,
    # reconstrua o trecho original para evitar perdas a cada nova compressão.
    old = decode(AUDIO / "words.mp3").copy()
    missing_pcm = not all((cache / f"{key}.npy").exists() for key in index)
    if not missing_pcm:
        old.fill(0)
        for key, clip in index.items():
            source = cache / f"{key}.npy"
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
            if key in CLIP_STARTS:
                data = data[round(CLIP_STARTS[key] * RATE) :].copy()
                data[:240] *= np.linspace(0, 1, 240)
                data = np.pad(data, (3600, 0))
            if key == "fourth":
                # Realce o /θ/ final para distinguir “fourth” de “four”.
                tail = data[round(0.750 * RATE) :]
                tail[:480] *= np.linspace(1, 1.5, 480)
                tail[480:] *= 1.5
        out = prepare(data, 24, 30)[0]
        np.save(cache / f"{key}.npy", data)
        index[key] = dict(
            start=sec(offset / RATE), end=sec((offset + len(out)) / RATE), peaks=peaks(out, 48)
        )
        parts.extend([out, np.zeros(8400, dtype="f")])
        offset += len(out) + 8400
    encode(folder / "words.mp3", np.concatenate(parts))
    if missing_pcm:
        preserve_sprite(folder, old)
    dump(folder / "words.json", index)


def blessed_adjective(model, voice, folder):
    """Preserva a tomada verbal de Gênesis no banco comum."""
    name = "psalms-1-blessed"
    if (AUDIO / f"{name}.mp3").exists():
        if not (AUDIO / f"{name}.json").exists():
            raise ValueError(f"Faltam os picos de {name}")
        return
    raw, _ = render(model, voice, BLESSED_ADJECTIVE + ".", 0.95)
    clip = prepare(raw, 24, 30)[0]
    encode(folder / f"{name}.mp3", clip)
    entry = dict(start=0, end=sec(len(clip) / RATE), peaks=peaks(clip, 48))
    dump(folder / f"{name}.json", {"blessed": entry})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets", type=Path, required=True)
    parser.add_argument("--book", choices=LEGACY_CHAPTERS, default="genesis")
    parser.add_argument("--chapter", type=int, help="Capítulo (por padrão, Gênesis 1 ou Salmo 23)")
    args = parser.parse_args()
    assets = args.assets
    sample = load(ROOT / f"data/{args.book}_sample.json")
    default = LEGACY_CHAPTERS[args.book]
    chapter = default if args.chapter is None else args.chapter
    rows = [v for v in sample if v["type"] == "paragraph text" and v["chapterNumber"] == chapter]
    if not rows or [v["verseNumber"] for v in rows] != list(range(1, len(rows) + 1)):
        parser.error("O capítulo WEB deve começar no versículo 1 e seguir em ordem")
    web = [v["value"].strip() for v in rows]
    prefix = args.book if chapter == default else f"{args.book}-{chapter}"
    source = args.book if chapter == default else f"{args.book}{chapter}"
    kjv = load(ROOT / f"frontend/src/sanctuary/content/{source}-kjv.json")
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
            name = f"{prefix}-{version}"
            index = AUDIO / f"{name}.json"
            tracks = load(index) if index.exists() else []
            if len(tracks) > len(lines):
                parser.error(f"O catálogo {name} contém menos versículos do que o áudio existente")
            if len(tracks) == len(lines):
                continue
            for i, line in enumerate(lines[len(tracks) :], len(tracks) + 1):
                key = f"{name}-{i}"
                if (AUDIO / f"{key}.mp3").exists():
                    parser.error(f"Faixa existente sem marcador em {index.name}: {key}")
                ph = sentence(lexicon, line, key)
                print("Gerando", key, flush=True)
                tracks.append(verse(model, voice, ph, line, folder / f"{key}.mp3"))
                words.update(w.lower().strip('.,:;"“”') for w in line.split())
            dump(folder / f"{name}.json", tracks)
        sprite(model, voice, lexicon, words, folder, cache)
        if prefix == "psalms-1":
            blessed_adjective(model, voice, folder)
        for path in folder.iterdir():
            path.replace(AUDIO / path.name)


if __name__ == "__main__":
    main()
