import { useEffect, useState } from "react";
import { Member } from "../interfaces/models";
import { getMemberByUsername } from "../services/https/members";
import { getUsername, isLoggedIn } from "../utils/session";

/** The logged-in member, or undefined for visitors and while loading. */
export function useCurrentMember(): Member | undefined {
  const [member, setMember] = useState<Member>();

  useEffect(() => {
    if (!isLoggedIn()) {
      return;
    }
    const loadMember = async () => {
      const result = await getMemberByUsername(getUsername());
      if (result) {
        setMember(result);
      }
    };
    loadMember();
  }, []);

  return member;
}
