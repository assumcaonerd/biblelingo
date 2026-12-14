import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useVoice } from "./useVoice";

function Player() {
  const { audio, say, failed, speaking } = useVoice();
  return (
    <>
      <audio ref={audio} />
      <button onClick={() => void say("set")}>set</button>
      <button onClick={() => void say("them")}>them</button>
      <output>{failed ? "erro" : speaking ? "tocando" : "parado"}</output>
    </>
  );
}

afterEach(() => vi.restoreAllMocks());

it("ao sair do jogo, pausa o próprio elemento que estava falando", () => {
  const { container, unmount } = render(<Player />);
  const el = container.querySelector("audio")!;
  const pause = vi.spyOn(el, "pause").mockImplementation(() => {});
  vi.spyOn(el, "play").mockResolvedValue();
  fireEvent.click(screen.getByText("set"));
  expect(screen.getByRole("status")).toHaveTextContent("tocando");
  pause.mockClear();
  unmount();
  expect(pause).toHaveBeenCalledOnce();
});

it("ignora a falha tardia da palavra anterior quando a próxima já começou", async () => {
  const { container, unmount } = render(<Player />);
  const el = container.querySelector("audio")!;
  const pause = vi.spyOn(el, "pause").mockImplementation(() => {});
  let reject!: (error: Error) => void;
  vi.spyOn(el, "play")
    .mockImplementationOnce(
      () =>
        new Promise<void>((_, fail) => {
          reject = fail;
        }),
    )
    .mockResolvedValue();
  fireEvent.click(screen.getByText("set"));
  fireEvent.click(screen.getByText("them"));
  pause.mockClear();
  await act(async () => reject(new Error("Reprodução anterior cancelada")));
  expect(pause).not.toHaveBeenCalled();
  expect(el.src).toContain("/words/them.mp3");
  expect(screen.getByRole("status")).toHaveTextContent("tocando");
  fireEvent.ended(el);
  expect(screen.getByRole("status")).toHaveTextContent("parado");
  unmount();
});
