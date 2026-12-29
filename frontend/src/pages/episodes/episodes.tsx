import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import PageShell from "../component/PageShell";
import "./style/episodes.css";
import { Episode } from "../../interfaces/models";
import { getEpisodeById } from "../../services/https/episodes";
import { getSelectedEpisodeId, setSelectedCartoonId } from "../../utils/session";

/** Splits "data:…,…,data:…,…", where each data URL has a comma of its own. */
const splitPictures = (pictures: string) => pictures.split(/,(?=data:)/);

function EpisodePage() {
  const navigate = useNavigate();
  const [episodes, setEpisodes] = useState<Episode[]>([]);

  useEffect(() => {
    const loadEpisode = async () => {
      try {
        const result = await getEpisodeById(getSelectedEpisodeId());
        if (result) {
          setEpisodes(result);
        } else {
          // Most likely an episode that was not bought.
          navigate("/Home/cartoon");
        }
      } catch (error) {
        console.error("Error fetching chapter by ID:", error);
      }
    };
    loadEpisode();
  }, [navigate]);

  // The API returns the single episode wrapped in a list.
  const episode = episodes[0];

  // The bookshelf opens episodes without selecting their cartoon.
  const selectCartoon = () => {
    if (episode?.CartoonID) {
      setSelectedCartoonId(episode.CartoonID);
    }
  };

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
            {splitPictures(episode.Pictures).map((picture, index) => (
              <img
                key={index}
                src={picture}
                alt={`${episode.Title} หน้า ${index + 1}`}
              />
            ))}
          </div>
          <nav className="reader-menu" aria-label="อ่านจบแล้วไปที่">
            <Link to="/Home/cartoon" className="btn" onClick={selectCartoon}>
              กลับไปหน้าเรื่อง
            </Link>
            <Link
              to="/Home/cartoon/episodes/comment"
              className="btn btn--black"
            >
              อ่านคอมเมนต์
            </Link>
          </nav>
        </>
      )}
    </PageShell>
  );
}

export default EpisodePage;
