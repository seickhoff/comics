import { useAppContext } from "../../hooks/useAppContext";
import { useServices } from "../../shared/adapters/services";
import { useMember } from "./memberContext";

export function useSignOut(): () => Promise<void> {
  const { departure } = useServices();
  const { saveNow } = useAppContext();
  const { id: memberId } = useMember();
  return () => departure.signOut({ memberId, saveNow });
}
