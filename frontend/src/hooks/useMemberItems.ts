import { useEffect, useState } from "react";
import { Id } from "../services/https/client";
import { useCurrentMember } from "./useCurrentMember";

/**
 * Loads a list that belongs to the logged-in member once the member is known.
 * Undefined until then, so that a page can tell "loading" from "empty".
 * `fetchItems` must be a stable function, such as a service function.
 */
export function useMemberItems<T>(
  fetchItems: (memberId: Id) => Promise<T[] | false>,
): T[] | undefined {
  const memberId = useCurrentMember()?.ID;
  const [items, setItems] = useState<T[]>();

  useEffect(() => {
    if (!memberId) {
      return;
    }
    const loadItems = async () => {
      const result = await fetchItems(memberId);
      setItems(result || []);
    };
    loadItems();
  }, [memberId, fetchItems]);

  return items;
}
