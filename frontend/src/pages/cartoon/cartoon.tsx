import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import "./style/style.css";

import PageShell from "../component/PageShell";
import EpisodeListItem from "./component/EpisodeListItem";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useGenres } from "../../hooks/useGenres";
import { Cartoon, Episode } from "../../interfaces/models";
import {
  checkFollow,
  createFollow,
  createHistory,
  deleteFollow,
} from "../../services/https/bookshelf";
import { getCartoonById } from "../../services/https/cartoons";
import {
  buyEpisode,
  getEpisodePayment,
  getEpisodesByCartoon,
} from "../../services/https/episodes";
import {
  checkRating,
  createRating,
  deleteRating,
} from "../../services/https/ratings";
import { showPaymentError, showPaymentSuccess } from "../../utils/confirmPayment";
import {
  getSelectedCartoonId,
  setSelectedEpisodeId,
} from "../../utils/session";

function CartoonPage() {
  const navigate = useNavigate();
  const member = useCurrentMember();
  const genreOf = useGenres();
  const [cartoon, setCartoon] = useState<Cartoon>();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [isBoughtById, setIsBoughtById] = useState<Record<number, boolean>>({});
  const [isFollowed, setIsFollowed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const cartoonId = getSelectedCartoonId();

    const loadCartoon = async () => {
      const result = await getCartoonById(cartoonId);
      if (result) {
        setCartoon(result);
      }
    };
    const loadEpisodes = async () => {
      const result = await getEpisodesByCartoon(cartoonId);
      if (result) {
        setEpisodes(result);
      }
    };
    loadCartoon();
    loadEpisodes();
  }, []);

  useEffect(() => {
    const setIsBought = (episodeId: number, isBought: boolean) =>
      setIsBoughtById((previous) => ({ ...previous, [episodeId]: isBought }));

    const checkBought = async (episodeId: number) => {
      const payment = await getEpisodePayment(episodeId, member?.ID);
      setIsBought(episodeId, payment.status);
    };

    episodes
      .filter((episode) => !(episode.ID in isBoughtById))
      .forEach((episode) => {
        setIsBought(episode.ID, false);
        checkBought(episode.ID);
      });

    checkFollow(member?.ID, cartoon?.ID).then((follow) =>
      setIsFollowed(Boolean(follow)),
    );
    checkRating(member?.ID, cartoon?.ID).then((rating) =>
      setIsLiked(Boolean(rating)),
    );
    // cartoon?.ID is left out to keep the original request pattern.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episodes, isBoughtById, member?.ID]);

  const handleBuy = async (episode: Episode) => {
    const result = await buyEpisode(episode.ID, member?.ID);
    if (result.status) {
      showPaymentSuccess(`คุณใช้ ${episode.Price} เหรียญ`);
    } else {
      showPaymentError(result.message);
    }
  };

  const openEpisode = (episodeId: number) => {
    createHistory(member?.ID, cartoon?.ID);
    setSelectedEpisodeId(episodeId);
    navigate("/Home/cartoon/episodes");
  };

  const toggleFollow = () => {
    setIsFollowed(!isFollowed);
    if (isFollowed) {
      deleteFollow(member?.ID, cartoon?.ID);
    } else {
      createFollow(member?.ID, cartoon?.ID);
    }
  };

  const toggleLike = () => {
    setIsLiked(!isLiked);
    if (isLiked) {
      deleteRating(member?.ID, cartoon?.ID);
    } else {
      createRating(member?.ID, cartoon?.ID);
    }
  };

  const hero = cartoon && (
    <div className="cartoon-hero">
      <img
        className="cover"
        src={cartoon.Square_Thumbnail}
        alt={`ปก ${cartoon.Title}`}
      />
      <div className="cartoon-info">
        <h1 className="cartoon-title">{cartoon.Title}</h1>
        <p className="cartoon-genre">{genreOf(cartoon)}</p>
        <p className="cartoon-summary">{cartoon.Summary}</p>
        <div className="cartoon-actions">
          <button
            type="button"
            className="btn"
            aria-pressed={isFollowed}
            onClick={toggleFollow}
          >
            {isFollowed ? "กำลังติดตาม" : "ติดตาม"}
          </button>
          <button
            type="button"
            className="btn btn--white"
            aria-pressed={isLiked}
            onClick={toggleLike}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 20.5 4.2 12.7a5 5 0 0 1 7.1-7.1l.7.8.7-.8a5 5 0 0 1 7.1 7.1z"
                fill={isLiked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
            {isLiked ? "ถูกใจแล้ว" : "ถูกใจ"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <PageShell hero={hero}>
      <section className="panel">
        <h2 className="section-title cartoon-episodes-title">ตอนทั้งหมด</h2>
        <p className="cartoon-hint">
          ตาเปิดคือตอนที่อ่านได้แล้ว ตาปิดคือตอนที่ต้องใช้เหรียญซื้อก่อน
        </p>
        <ul className="episodes">
          {episodes.map((episode) => (
            <EpisodeListItem
              key={episode.ID}
              episode={episode}
              isBought={isBoughtById[episode.ID]}
              coins={member?.Coins}
              onOpen={() => openEpisode(episode.ID)}
              onBuy={() => handleBuy(episode)}
            />
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

export default CartoonPage;
