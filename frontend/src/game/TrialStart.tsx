import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, RotateCcw } from "lucide-react";
import { hasTrial, restartTrial, trialMap, writeLocal } from "../trial";
import { missions } from "./missions";
import { count, empty, passage, readSave, saveKey, story } from "./progress";

export default function TrialStart({ id, canLeave }: { id?: string; canLeave: boolean }) {
  const navigate = useNavigate();
  const owner = id ?? "guest";
  const [previous] = useState(() => {
    try {
      return hasTrial(owner) ? readSave(id, owner) : null;
    } catch {
      return null;
    }
  });
  const [reset, setReset] = useState(false);
  const [error, setError] = useState(false);
  const resume = previous && !reset;
  const level = resume ? Math.min(count(previous), missions.length - 1) : 0;
  function enter() {
    try {
      if (reset) restartTrial(owner);
      if (!resume) writeLocal(saveKey(id), JSON.stringify(empty()), owner);
      navigate(trialMap, { replace: true });
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <div className="j-trial-scene">
        <img src={story(level)} alt="" />
        <div>
          <small>
            Fase {level + 1} · {passage(level)}
          </small>
          <h3>{missions[level].title}</h3>
        </div>
      </div>
      <p>
        {reset
          ? "Isso apaga apenas a partida de teste desta aba. Sua jornada principal continua salva."
          : "Você ganha estrelas e XP no teste. Suas conquistas e revisões da jornada principal ficam intactas."}
      </p>
      <p>
        O teste dura até fechar esta aba. No mapa, toque em <b>Sair do teste</b> para voltar.
      </p>
      {!canLeave ? (
        <p role="alert">
          Sua jornada ainda não foi salva. Libere espaço no navegador ou sincronize a conta antes de sair.
        </p>
      ) : error ? (
        <p role="alert">O navegador não conseguiu guardar o teste nesta aba. Sua partida continua aberta.</p>
      ) : (
        <>
          <button className="j-gold" onClick={enter}>
            <Play fill="currentColor" />{" "}
            {resume ? "Continuar teste" : reset ? "Recomeçar na fase 1" : "Começar teste"}
          </button>
          {previous && (
            <button className="j-text" onClick={() => setReset(!reset)}>
              {!reset && <RotateCcw size={17} />} {reset ? "Cancelar" : "Novo teste desde o início"}
            </button>
          )}
        </>
      )}
    </>
  );
}
