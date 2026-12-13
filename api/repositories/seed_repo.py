"""Seed idempotente de vocabulário a partir de um capítulo."""

from __future__ import annotations

from datetime import date
from typing import Any

from app.domain.quiz import get_translation
from app.parser import clean_word, extract_words
from app.quiz import load_dictionary

from api.database import DEFAULT_USER_ID
from .content_repo import ContentNotFoundError, ContentRepository
from .progress_repo import ProgressRepository
from .vocabulary_repo import VocabularyRepository


class SeedInputError(ValueError):
    """Livro, capítulo ou versículo inexistente."""


class VerseWordError(ValueError):
    """A seleção não corresponde ao versículo."""


def _token(word: str) -> str:
    return word.strip().lower().replace("’", "'").strip('.,;:!?"“”')


def _selected_words(text: str, words: list[str] | None) -> list[str]:
    if not words:
        raise VerseWordError("verse_number requires a non-empty words list")
    tokens = {_token(word) for word in text.split()}
    selected = [_token(word) for word in words]
    if not all(word and word in tokens for word in selected):
        raise VerseWordError("Selected words must occur in this WEB verse")
    # O aluno pode selecionar até artigos e pronomes curtos, como "a" e "I".
    return [clean_word(word) or word for word in selected]


class SeedRepository:
    def __init__(self) -> None:
        self.progress_repo = ProgressRepository()
        self.vocabulary_repo = VocabularyRepository()

    def seed_chapter(
        self,
        *,
        user_id: str = DEFAULT_USER_ID,
        book: str,
        chapter: int,
        verse_number: int | None = None,
        words: list[str] | None = None,
        native_lang: str = "pt",
        today: date | None = None,
    ) -> dict[str, Any]:
        book_key = book.strip().lower()
        if not book_key:
            raise SeedInputError("book must not be empty")
        if chapter < 1:
            raise SeedInputError("chapter must be >= 1")

        try:
            verses = ContentRepository().get_chapter(book_key, chapter)["verses"]
        except (ContentNotFoundError, FileNotFoundError) as exc:
            raise SeedInputError(str(exc)) from exc

        if not verses:
            raise SeedInputError(f"No verses found for {book_key} chapter {chapter}")

        book_title = book_key.capitalize()
        dictionary = load_dictionary()
        review_date = today or date.today()

        # Mapa palavra -> (origin, context) da primeira ocorrência útil
        discovered: dict[str, tuple[str, str]] = {}

        if verse_number is not None:
            origin = f"{book_title} {chapter}:{verse_number}"
            text = " ".join(v["text"] for v in verses if v["verse_number"] == verse_number)
            if not text:
                raise SeedInputError(f"Verse not found: {origin}")
            for word in _selected_words(text, words):
                discovered[word] = (origin, text)
        elif words:
            for raw in words:
                normalized = str(raw).strip().lower()
                if normalized and normalized not in discovered:
                    discovered[normalized] = (f"{book_title} {chapter}", "")
        else:
            for item in verses:
                verse_num = item["verse_number"]
                text = item["text"]
                origin = f"{book_title} {chapter}:{verse_num}"
                for word in extract_words(text):
                    if word not in discovered:
                        discovered[word] = (origin, text)

        connection = self.progress_repo.transaction(user_id)
        try:
            vocabulary = self.vocabulary_repo.load(connection, user_id)
            words_new = 0
            words_existing = 0
            with_translation = 0
            sample_new: list[str] = []

            for word, (origin, context) in discovered.items():
                if get_translation(word, dictionary, native_lang):
                    with_translation += 1

                # O seed antigo com words trazia uma referência sem o texto.
                existing = vocabulary.words.get(word)
                if verse_number is not None and existing and not existing.get("context"):
                    existing["origin"] = origin
                was_new = vocabulary.add_word(word, origin, context=context)
                if was_new:
                    words_new += 1
                    if len(sample_new) < 8:
                        sample_new.append(word)
                else:
                    words_existing += 1

            self.vocabulary_repo.save(connection, vocabulary, user_id)
            due = vocabulary.get_due_words(limit=100, today=review_date)
            connection.commit()

            return {
                "book": book_key,
                "chapter": chapter,
                "words_seen": len(discovered),
                "words_new": words_new,
                "words_existing": words_existing,
                "words_with_translation": with_translation,
                "due_count": len(due),
                "sample_new": sample_new,
            }
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()
