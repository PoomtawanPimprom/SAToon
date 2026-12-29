import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import PageShell from "../component/PageShell";
import "./style/episodes.css";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { Episode, ListedEpisode } from "../../interfaces/models";
import { createHistory } from "../../services/https/bookshelf";
import {
  getEpisodeById,
  getEpisodesByCartoon,
} from "../../services/https/episodes";
import { cartoonPath, commentsPath, episodePath } from "../../utils/paths";
import { splitPictures } from "../../utils/splitPictures";

function EpisodePage() {
  const navigate = useNavigate();
  const params = useParams();
  const cartoonId = Number(params.cartoonId);
  const episodeId = Number(params.episodeId);
  const memberId = useCurrentMember()?.ID;
  const [episode, setEpisode] = useState<Episode>();
  const [siblings, setSiblings] = useState<ListedEpisode[]>([]);

  useEffect(() => {
    let isCurrent = true;
    const loadEpisode = async () => {
      // The API returns the single episode wrapped in a list.
      const result = await getEpisodeById(episodeId);
      if (!isCurrent) {
        return;
      }
      if (!result || result.length === 0) {
        // Most likely an episode that was not bought.
        navigate(cartoonPath(cartoonId), { replace: true });
        return;
      }
      const ownCartoonId = result[0].CartoonID;
      if (ownCartoonId && ownCartoonId !== cartoonId) {
        navigate(episodePath(ownCartoonId, episodeId), { replace: true });
        return;
      }
      setEpisode(result[0]);
      window.scrollTo(0, 0);
      const list = await getEpisodesByCartoon(cartoonId);
      if (isCurrent) {
        setSiblings(list || []);
      }
    };
    loadEpisode();
    return () => {
      isCurrent = false;
    };
  }, [cartoonId, episodeId, navigate]);

  useEffect(() => {
    if (memberId && episode) {
      createHistory(memberId, episode.ID);
    }
  }, [memberId, episode]);

  const index = siblings.findIndex(({ ID }) => ID === episode?.ID);
  const previous = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 ? siblings[index + 1] : undefined;

  const renderLink = (
    target: ListedEpisode | undefined,
    label: string,
    className: string,
  ) =>
    target &&
    (target.CanRead ? (
      <Link to={episodePath(cartoonId, target.ID)} className={className}>
        {label}
      </Link>
    ) : (
      <Link to={cartoonPath(cartoonId)} className={className}>
        ซื้อตอนที่ {target.Epnumber}
      </Link>
    ));

  return (
    <PageShell
      hero={
        episode && (
          <>
            <p className="reader-number">ตอนที่ {episode.Epnumber}</p>
            <h1 className="page-title">{episode.Title}</h1>
          </>
        )
      }
    >
      {episode && (
        <>
          <div className="reader">
            {splitPictures(episode.Pictures).map((picture, page) => (
              <img
                key={page}
                src={picture}
                alt={`${episode.Title} หน้า ${page + 1}`}
              />
            ))}
          </div>
          <nav className="reader-menu" aria-label="อ่านจบแล้วไปที่">
            {renderLink(previous, "ตอนก่อนหน้า", "btn btn--white")}
            {renderLink(next, "ตอนถัดไป", "btn")}
            <Link
              to={commentsPath(cartoonId, episode.ID)}
              className="btn btn--black"
            >
              อ่านคอมเมนต์
            </Link>
            <Link to={cartoonPath(cartoonId)} className="btn btn--text">
              กลับไปหน้าเรื่อง
            </Link>
          </nav>
        </>
      )}
    </PageShell>
  );
}

export default EpisodePage;
