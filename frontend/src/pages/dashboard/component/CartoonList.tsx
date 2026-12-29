import { useState } from "react";
import { Link } from "react-router";
import CartoonCard from "./CartoonCard";
import { Cartoon } from "../../../interfaces/models";

interface CartoonListProps {
  cartoons: Cartoon[];
  genreOf: (cartoon: Cartoon) => string | undefined;
}

/** All cartoons, or those of the chosen genre. */
function CartoonList({ cartoons, genreOf }: CartoonListProps) {
  const [chosen, setChosen] = useState<string>();
  const genres = cartoons
    .map(genreOf)
    .filter((genre, index, all) => genre && all.indexOf(genre) === index);
  const shown = chosen
    ? cartoons.filter((cartoon) => genreOf(cartoon) === chosen)
    : cartoons;

  return (
    <>
      <h2 className="section-title home-all-title">ทุกเรื่องบน SAToon</h2>
      <div className="home-genres" role="group" aria-label="เลือกแนว">
        {[undefined, ...genres].map((genre) => (
          <button
            key={genre ?? ""}
            type="button"
            aria-pressed={genre === chosen}
            onClick={() => setChosen(genre)}
          >
            {genre ?? "ทุกแนว"}
          </button>
        ))}
      </div>
      <div className="home-all">
        {shown.map((cartoon) => (
          <CartoonCard
            key={cartoon.ID}
            cartoon={cartoon}
            genre={genreOf(cartoon)}
          />
        ))}
        <div className="home-publish">
          <p>มีเรื่องของตัวเองไหม</p>
          <Link to="/Publish" className="btn btn--black">
            เผยแพร่ผลงาน
          </Link>
        </div>
      </div>
    </>
  );
}

export default CartoonList;
