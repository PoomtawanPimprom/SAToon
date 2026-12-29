import { useEffect, useState } from "react";
import { Cartoon } from "../interfaces/models";
import { getCategories } from "../services/https/cartoons";

/** Returns a function that names the genre of a cartoon, once loaded. */
export function useGenres() {
  const [genres, setGenres] = useState<Record<number, string>>({});

  useEffect(() => {
    const loadGenres = async () => {
      const categories = await getCategories();
      if (categories) {
        setGenres(
          Object.fromEntries(categories.map(({ ID, Type }) => [ID, Type])),
        );
      }
    };
    loadGenres();
  }, []);

  return (cartoon: Cartoon): string | undefined =>
    genres[cartoon.CategoriesID ?? 0];
}
