import { Cartoon } from "../../../interfaces/models";
import { Rank } from "../../../services/https/ratings";

const MEDALS: Record<Rank, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

interface TopRatedCardProps {
  rank: Rank;
  cartoon: Cartoon | undefined;
  onClick: () => void;
}

function TopRatedCard({ rank, cartoon, onClick }: TopRatedCardProps) {
  return (
    <div className="ratingbox">
      <div className={`ratingtoptoon${rank}`} onClick={onClick}>
        <div className="coverpagetoprating">
          <img className="imgforrating" src={cartoon?.Square_Thumbnail} />
        </div>
        <div className="infotoontop">
          <h1 className={`rank${rank}`}>{`#${rank}${MEDALS[rank]}`}</h1>
          <h2 className="toptoonname">{cartoon?.Title}</h2>
        </div>
      </div>
    </div>
  );
}

export default TopRatedCard;
