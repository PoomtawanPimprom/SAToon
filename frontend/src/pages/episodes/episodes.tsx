import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import PageShell from "../component/PageShell";
import "./style/episodes.css";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { Episode, ListedEpisode } from "../../interfaces/models";
import { createHistory } from "../../services/https/bookshelf";
import {
  getEpisodeById,
  getEpisodesByCartoon,
} from "../../services/https/episodes";
import {
  getSelectedEpisodeId,
  setSelectedCartoonId,
  setSelectedEpisodeId,
} from "../../utils/session";
import { splitPictures } from "../../utils/splitPictures";

function EpisodePage() {
  const navigate = useNavigate();
  // Changes with every navigation, also from one episode to the next.
  const { key } = useLocation();
  const memberId = useCurrentMember()?.ID;
  const [episode, setEpisode] = useState<Episode>();
  const [siblings, setSiblings] = useState<ListedEpisode[]>([]);

  useEffect(() => {
    let isCurrent = true;
    const loadEpisode = async () => {
      // The API returns the single episode wrapped in a list.
      const result = await getEpisodeById(getSelectedEpisodeId());
      if (!isCurrent) {
        return;
      }
      if (!result || result.length === 0) {
        // Most likely an episode that was not bought.
        navigate("/Home/cartoon");
        return;
      }
      setEpisode(result[0]);
      window.scrollTo(0, 0);
      // The bookshelf opens episodes without selecting their cartoon.
      setSelectedCartoonId(result[0].CartoonID ?? undefined);
      const list = await getEpisodesByCartoon(result[0].CartoonID);
      if (isCurrent) {
        setSiblings(list || []);
      }
    };
    loadEpisode();
    return () => {
      isCurrent = false;
    };
  }, [key, navigate]);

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
      <Link
        to="/Home/cartoon/episodes"
        className={className}
        onClick={() => setSelectedEpisodeId(target.ID)}
      >
        {label}
      </Link>
    ) : (
      <Link to="/Home/cartoon" className={className}>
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
              to="/Home/cartoon/episodes/comment"
              className="btn btn--black"
            >
              อ่านคอมเมนต์
            </Link>
            <Link to="/Home/cartoon" className="btn btn--text">
              กลับไปหน้าเรื่อง
            </Link>
          </nav>
        </>
      )}
    </PageShell>
  );
}

export default EpisodePage;
