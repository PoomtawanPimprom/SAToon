import { useEffect, useState } from "react";
import { Cartoon } from "../interfaces/models";
import { getCartoonById } from "../services/https/cartoons";
import { getTopRating, Rank } from "../services/https/ratings";

/** The cartoon at the given place in the rating top 3. */
export function useTopRatedCartoon(rank: Rank): Cartoon | undefined {
  const [cartoonId, setCartoonId] = useState<number | null>();
  const [cartoon, setCartoon] = useState<Cartoon>();

  useEffect(() => {
    const loadRating = async () => {
      const rating = await getTopRating(rank);
      if (rating) {
        setCartoonId(rating.CartoonID);
      }
    };
    loadRating();
  }, [rank]);

  useEffect(() => {
    if (!cartoonId) {
      return;
    }
    const loadCartoon = async () => {
      const result = await getCartoonById(cartoonId);
      if (result) {
        setCartoon(result);
      }
    };
    loadCartoon();
  }, [cartoonId]);

  return cartoon;
}
