import { useState } from "react";
import { Link } from "react-router";
import EpisodeEyes from "./EpisodeEyes";
import { Episode } from "../../../interfaces/models";

interface EpisodeListItemProps {
  episode: Episode;
  /** Can be read: bought, free, or an own work. */
  isBought: boolean;
  /** Balance of the member; undefined until it has been loaded. */
  coins: number | undefined;
  /** Address of the page to read it on. */
  readPath: string;
  onBuy: () => Promise<void>;
  /** For visitors: where to log in before buying. */
  loginPath?: string;
}

function EpisodeListItem({
  episode,
  isBought,
  coins,
  readPath,
  onBuy,
  loginPath,
}: EpisodeListItemProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const isAffordable = coins === undefined || coins >= episode.Price;

  const buy = async () => {
    setIsBuying(true);
    await onBuy();
    setIsBuying(false);
    setIsAsking(false);
  };

  const renderAction = () => {
    if (isBought) {
      return (
        <Link
          to={readPath}
          className="btn btn--black"
          aria-label={`อ่านตอนที่ ${episode.Epnumber}`}
        >
          อ่าน
        </Link>
      );
    }
    const buyLabel = `ซื้อตอนที่ ${episode.Epnumber} ราคา ${episode.Price} เหรียญ`;
    if (loginPath) {
      return (
        <Link to={loginPath} className="btn" aria-label={buyLabel}>
          ซื้อ {episode.Price} เหรียญ
        </Link>
      );
    }
    if (!isAsking) {
      return (
        <button
          type="button"
          className="btn"
          aria-label={buyLabel}
          onClick={() => setIsAsking(true)}
        >
          ซื้อ {episode.Price} เหรียญ
        </button>
      );
    }
    return (
      <div className="episode-confirm">
        <p>
          ใช้ {episode.Price} เหรียญ จากที่มี {coins}
        </p>
        {isAffordable ? (
          <button
            type="button"
            className="btn btn--magenta"
            disabled={isBuying}
            onClick={buy}
          >
            ซื้อตอนนี้
          </button>
        ) : (
          <Link to="/Buycoin" className="btn btn--magenta">
            เติมเหรียญ
          </Link>
        )}
        <button
          type="button"
          className="btn btn--text"
          onClick={() => setIsAsking(false)}
        >
          ยกเลิก
        </button>
      </div>
    );
  };

  return (
    <li className="episode">
      <EpisodeEyes state={isBought ? "open" : isAsking ? "half" : "shut"} />
      <img className="cover" src={episode.Thumbnail} alt="" />
      <div className="episode-text">
        <p className="episode-number">ตอนที่ {episode.Epnumber}</p>
        <h3 className="episode-title">{episode.Title}</h3>
      </div>
      {renderAction()}
    </li>
  );
}

export default EpisodeListItem;
