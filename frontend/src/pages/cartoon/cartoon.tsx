import { useState, useEffect } from "react";
import { Layout } from "antd";
import { useNavigate } from "react-router";
import "./style/LikeButton.css";
import "./style/style.css";
import "./style/followButton.css";

import PageHeader from "../component/PageHeader";
import EpisodeListItem from "./component/EpisodeListItem";
import { useCurrentMember } from "../../hooks/useCurrentMember";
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
import {
  confirmPayment,
  showPaymentError,
  showPaymentSuccess,
} from "../../utils/confirmPayment";
import {
  getSelectedCartoonId,
  setSelectedEpisodeId,
} from "../../utils/session";

function CartoonPage() {
  const navigate = useNavigate();
  const member = useCurrentMember();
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
    const confirmed = await confirmPayment(
      "คุณต้องการชำระเหรียญ?",
      `คุณต้องการจ่ายชำระเหรียญจำนวน  ${episode.Price} Coin`,
    );
    if (!confirmed) {
      return;
    }
    const result = await buyEpisode(episode.ID, member?.ID);
    if (result.status) {
      showPaymentSuccess(`คุณใช้ coin จำนวน ${episode.Price}`);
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

  return (
    <Layout>
      <PageHeader />
      <Layout.Content
        style={{ padding: "10px 10px 10px 10px", height: "100%" }}
        className="dashboardbackgroud"
      >
        <div className="dashboardbackgroud">
          <div className="all">
            <div className="top">
              <div className="imageshowInCartoon">
                <img
                  className="imageshowimage"
                  src={cartoon?.Horizontal_Thumbnail}
                  alt="search--v1"
                />
              </div>
            </div>
            <div className="below">
              <div className="infobox">
                <div className="info">
                  <h1 className="toonname">{cartoon?.Title}</h1>
                  <br></br>
                  <div className="detailinfo">
                    <br></br>
                    <p>{cartoon?.Summary}</p>
                  </div>

                  <div className="showlike"></div>
                  <div className="blankspace"></div>
                  <div className="followNlikeButton">
                    <div>
                      <div
                        onClick={toggleFollow}
                        className={isFollowed ? "Followed" : "Follow"}
                      >
                        {isFollowed ? "✔️  Followed" : "➕ Follow"}
                      </div>
                    </div>

                    <div className="likebutton">
                      <div
                        onClick={toggleLike}
                        className={isLiked ? "liked" : "LIKE"}
                      >
                        {isLiked ? "💖 LIKED" : "🤍 LIKE"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="eplist">
                <div className="blankspaceep"></div>
                <div className="listzone">
                  {episodes.map((episode) => (
                    <EpisodeListItem
                      key={episode.ID}
                      episode={episode}
                      isBought={isBoughtById[episode.ID]}
                      onOpen={() => openEpisode(episode.ID)}
                      onBuy={() => handleBuy(episode)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout.Content>
    </Layout>
  );
}

export default CartoonPage;
