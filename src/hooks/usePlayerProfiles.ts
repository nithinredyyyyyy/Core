import { useEffect, useState } from "react";
import type { PlayerProfileRecord } from "../data/players";

export function usePlayerProfiles() {
  const [profiles, setProfiles] = useState<PlayerProfileRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    void import("../data/players").then(({ playerProfiles }) => {
      if (!active) return;
      setProfiles(playerProfiles);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);
  return { profiles, loaded };
}
