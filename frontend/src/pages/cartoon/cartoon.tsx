import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import "./style/style.css";

import PageShell from "../component/PageShell";
import EpisodeListItem from "./component/EpisodeListItem";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useGenres } from "../../hooks/useGenres";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { ListedEpisode, ReadCartoon, SignedCartoon } from "../../interfaces/models";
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
import { showPaymentError } from "../../utils/dialogs";
import { errorText } from "../../utils/errorText";
import {
  authorPath,
  cartoonPath,
  episodePath,
  loginPath,
} from "../../utils/paths";
import { isLoggedIn } from "../../utils/session";

function CartoonPage() {
  const navigate = useNavigate();
  const cartoonId = Number(useParams().cartoonId);
  // Visitors come back here after the login.
  const pathToLogin = loginPath(cartoonPath(cartoonId));
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const member = useCurrentMember();
  const memberId = member?.ID;
  const genreOf = useGenres();
  const [cartoon, setCartoon] = useState<SignedCartoon | null>();
  const [episodes, setEpisodes] = useState<ListedEpisode[]>();
  const [lastRead, setLastRead] = useState<ReadCartoon>();
  /** Coins spent on this page since the member was loaded. */
  const [spent, setSpent] = useState(0);
  const [isFollowed, setIsFollowed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getCartoonById(cartoonId).then(
      (result) => isCurrent && setCartoon(result || null),
    );
    getEpisodesByCartoon(cartoonId).then(
      (result) => isCurrent && setEpisodes(result || []),
    );
    return () => {
      isCurrent = false;
    };
  }, [cartoonId]);

  useEffect(() => {
    if (!memberId) {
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
      // This render also refreshes the balance in the menu.
      setEpisodes((all) =>
        all?.map((one) =>
          one.ID === episode.ID ? { ...one, CanRead: true } : one,
        ),
      );
      setSpent((sum) => sum + episode.Price);
      showSuccess(
        `ซื้อตอนที่ ${episode.Epnumber} แล้ว ใช้ ${episode.Price} เหรียญ อ่านได้เลย`,
      );
    } else {
      showPaymentError(errorText(result.message, "ลองใหม่อีกครั้ง"));
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showSuccess("คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย");
    } catch {
      showError("คัดลอกไม่ได้ ให้คัดลอกจากช่องที่อยู่เว็บแทน");
    }
  };

  const toggleFollow = () => {
    if (!isLoggedIn()) {
      navigate(pathToLogin);
      return;
    }
    setIsFollowed(!isFollowed);
    if (isFollowed) {
      deleteFollow(memberId, cartoonId);
    } else {
      createFollow(memberId, cartoonId);
    }
  };

  const toggleLike = () => {
    if (!isLoggedIn()) {
      navigate(pathToLogin);
      return;
    }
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
        {cartoon.MemberID && cartoon.Author && (
          <p className="cartoon-author">
            โดย <Link to={authorPath(cartoon.MemberID)}>{cartoon.Author}</Link>
          </p>
        )}
        <p className="cartoon-genre">{genreOf(cartoon)}</p>
        <p className="cartoon-summary">{cartoon.Summary}</p>
        <div className="cartoon-actions">
          {lastRead?.EpisodeID && (
            <Link
              to={episodePath(cartoonId, lastRead.EpisodeID)}
              className="btn btn--black"
            >
              อ่านต่อ ตอนที่ {lastRead.Epnumber}
            </Link>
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
            <svg
              className={isLiked ? "heart--liked" : undefined}
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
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
          <button
            type="button"
            className="btn btn--text cartoon-share"
            onClick={copyLink}
          >
            คัดลอกลิงก์
          </button>
        </div>
      </div>
    </div>
  );

  if (cartoon === null) {
    return (
      <PageShell hero={<h1 className="page-title">ไม่เจอเรื่องนี้</h1>}>
        <section className="panel empty">
          <p>เรื่องนี้อาจถูกลบไปแล้ว หรือลิงก์ไม่ครบ</p>
          <Link to="/Home" className="btn">
            เลือกเรื่องอื่น
          </Link>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell hero={hero}>
      {contextHolder}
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
              coins={member && member.Coins - spent}
              readPath={episodePath(cartoonId, episode.ID)}
              onBuy={() => handleBuy(episode)}
              loginPath={isLoggedIn() ? undefined : pathToLogin}
            />
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

export default CartoonPage;
