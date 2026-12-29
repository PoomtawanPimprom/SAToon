import { Link } from "react-router";
import { Cartoon } from "../../../interfaces/models";
import { cartoonPath } from "../../../utils/paths";

interface CartoonCardProps {
  cartoon: Cartoon;
  genre: string | undefined;
  /** Place in the top 3; leave out for other cartoons. */
  rank?: number;
  /** A white card with a large cover. */
  large?: boolean;
}

function CartoonCard({ cartoon, genre, rank, large }: CartoonCardProps) {
  return (
    <Link
      to={cartoonPath(cartoon.ID)}
      className={large ? "cartoon-card cartoon-card--large" : "cartoon-card"}
    >
      <img className="cover" src={cartoon.Square_Thumbnail} alt="" />
      <span className="cartoon-card-text">
        {rank && <span className="cartoon-card-rank">{rank}</span>}
        <span className="cartoon-card-title">{cartoon.Title}</span>
        {genre && <span className="cartoon-card-genre">{genre}</span>}
      </span>
    </Link>
  );
}

export default CartoonCard;
