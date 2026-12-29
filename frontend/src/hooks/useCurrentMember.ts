import { useEffect, useState } from "react";
import { Member } from "../interfaces/models";
import { getMemberByUsername } from "../services/https/members";
import { getUsername } from "../utils/session";

/** The logged-in member, or undefined until it has been loaded. */
export function useCurrentMember(): Member | undefined {
  const [member, setMember] = useState<Member>();

  useEffect(() => {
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
