import { Episode } from "../../../interfaces/models";

interface EpisodeListItemProps {
  episode: Episode;
  isBought: boolean;
  onOpen: () => void;
  onBuy: () => void;
}

function EpisodeListItem({
  episode,
  isBought,
  onOpen,
  onBuy,
}: EpisodeListItemProps) {
  return (
    <div className="list">
      <div className="listbox">
        <div className="imgEP">
          <img className="imgForEP" src={episode.Thumbnail} />
        </div>
        <div className="EPinfoCartoon">
          <div className="EPNumber">
            <p className="NumberEPInCartoon">EP.{episode.Epnumber}</p>
          </div>
          <div className="blankSpaceInEPCartoon1"></div>
          <div className="toonnameAndDate">
            <p className="toonnameInCatoon">{episode.Title}</p>
            <p className="DateInCartoon"> </p>
          </div>
          <div className="blankSpaceInEPCartoon2"></div>

          <div className="priceInCartoon">
            {isBought ? (
              <div>
                <div style={{ color: "white" }} onClick={onOpen}>
                  สินค้าถูกซื้อแล้ว!
                </div>
              </div>
            ) : (
              <div className="boxforprice" onClick={onBuy}>
                <div className="boxprice">
                  <p className="EPPrice">{episode.Price} 🪙</p>
                </div>
                <div className="blankpriceForBackIn"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EpisodeListItem;
