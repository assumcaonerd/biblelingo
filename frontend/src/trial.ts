import { createContext, useContext } from "react";

// The URL selects the mode, never the owner. Keep the owner in the component tree
// so delayed saves retain the scope they were started in, even after navigation.
export const TrialContext = createContext<string | undefined>(undefined);
export const useTrial = () => useContext(TrialContext);
export const trialMap = "/jogar?teste=1";

function prefix(owner: string) {
  return "biblelingo.test.v1." + encodeURIComponent(owner) + ":";
}

export function readLocal(key: string, trial?: string) {
  return trial === undefined ? localStorage.getItem(key) : sessionStorage.getItem(prefix(trial) + key);
}

export function writeLocal(key: string, value: string, trial?: string) {
  if (trial === undefined) localStorage.setItem(key, value);
  else sessionStorage.setItem(prefix(trial) + key, value);
}

export function removeLocal(key: string, trial?: string) {
  if (trial === undefined) localStorage.removeItem(key);
  else sessionStorage.removeItem(prefix(trial) + key);
}

function trialKeys(owner: string) {
  const scope = prefix(owner);
  return Object.keys(sessionStorage).filter((key) => key.startsWith(scope));
}

export function hasTrial(owner: string) {
  return trialKeys(owner).length > 0;
}

// Only remove this user's temporary data, never the real game or another tester's run.
export function restartTrial(owner: string) {
  for (const key of trialKeys(owner)) sessionStorage.removeItem(key);
}
