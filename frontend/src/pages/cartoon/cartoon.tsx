import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import "./style/style.css";

import PageShell from "../component/PageShell";
import EpisodeListItem from "./component/EpisodeListItem";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useGenres } from "../../hooks/useGenres";
import { Cartoon, ListedEpisode, ReadCartoon } from "../../interfaces/models";
import {
  checkFollow,
  createFollow,
  deleteFollow,
  getReadingHistory,
} from "../../services/https/bookshelf";
import { getCartoonById } from "../../services/https/cartoons";
import { buyEpisode, getEpisodesByCartoon } from "../../services/https/episodes";
import {
  checkRating,
  createRating,
  deleteRating,
} from "../../services/https/ratings";
import { showPaymentError, showPaymentSuccess } from "../../utils/dialogs";
import { errorText } from "../../utils/errorText";
import {
  getSelectedCartoonId,
  setSelectedEpisodeId,
} from "../../utils/session";

function CartoonPage() {
  const navigate = useNavigate();
  // Changes with every navigation, also from a notification on this page.
  const { key } = useLocation();
  const member = useCurrentMember();
  const memberId = member?.ID;
  const genreOf = useGenres();
  const [cartoon, setCartoon] = useState<Cartoon>();
  const [episodes, setEpisodes] = useState<ListedEpisode[]>();
  const [lastRead, setLastRead] = useState<ReadCartoon>();
  const [isFollowed, setIsFollowed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const cartoonId = getSelectedCartoonId();
    getCartoonById(cartoonId).then(
      (result) => isCurrent && setCartoon(result || undefined),
    );
    getEpisodesByCartoon(cartoonId).then(
      (result) => isCurrent && setEpisodes(result || []),
    );
    return () => {
      isCurrent = false;
    };
  }, [key]);

  const cartoonId = cartoon?.ID;
  useEffect(() => {
    if (!memberId || !cartoonId) {
      return;
    }
    let isCurrent = true;
    checkFollow(memberId, cartoonId).then(
      (follow) => isCurrent && setIsFollowed(Boolean(follow)),
    );
    checkRating(memberId, cartoonId).then(
      (rating) => isCurrent && setIsLiked(Boolean(rating)),
    );
    getReadingHistory(memberId).then(
      (history) =>
        isCurrent &&
        setLastRead((history || []).find(({ ID }) => ID === cartoonId)),
    );
    return () => {
      isCurrent = false;
    };
  }, [memberId, cartoonId]);

  const handleBuy = async (episode: ListedEpisode) => {
    const result = await buyEpisode(episode.ID, memberId);
    if (result.status) {
      showPaymentSuccess(`คุณใช้ ${episode.Price} เหรียญ`);
    } else {
      showPaymentError(errorText(result.message, "ลองใหม่อีกครั้ง"));
    }
  };

  const openEpisode = (episodeId: number) => {
    setSelectedEpisodeId(episodeId);
    navigate("/Home/cartoon/episodes");
  };

  const toggleFollow = () => {
    setIsFollowed(!isFollowed);
    if (isFollowed) {
      deleteFollow(memberId, cartoonId);
    } else {
      createFollow(memberId, cartoonId);
    }
  };

  const toggleLike = () => {
    setIsLiked(!isLiked);
    if (isLiked) {
      deleteRating(memberId, cartoonId);
    } else {
      createRating(memberId, cartoonId);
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
          {lastRead?.EpisodeID && (
            <button
              type="button"
              className="btn btn--black"
              onClick={() => openEpisode(lastRead.EpisodeID as number)}
            >
              อ่านต่อ ตอนที่ {lastRead.Epnumber}
            </button>
          )}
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
          {episodes?.length === 0 && <li>เรื่องนี้ยังไม่มีตอน</li>}
          {episodes?.map((episode) => (
            <EpisodeListItem
              key={episode.ID}
              episode={episode}
              isBought={episode.CanRead}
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
