import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ListedEpisode } from "../../../interfaces/models";
import {
  deleteEpisode,
  getEpisodesByCartoon,
} from "../../../services/https/episodes";
import { confirmDialog } from "../../../utils/dialogs";
import { errorText } from "../../../utils/errorText";
import { setSelectedCartoonId } from "../../../utils/session";

interface EpisodeManagerProps {
  cartoonId: number;
  showSuccess: (text: string) => void;
  showError: (text: string) => void;
}

/** The episodes of a cartoon with links to change or delete them. */
function EpisodeManager({
  cartoonId,
  showSuccess,
  showError,
}: EpisodeManagerProps) {
  const [episodes, setEpisodes] = useState<ListedEpisode[]>();

  useEffect(() => {
    getEpisodesByCartoon(cartoonId).then((result) => setEpisodes(result || []));
  }, [cartoonId]);

  const remove = async (episode: ListedEpisode) => {
    const confirmed = await confirmDialog(
      `ลบตอนที่ ${episode.Epnumber}?`,
      `"${episode.Title}" และคอมเมนต์ของตอนนี้จะหายไป กู้คืนไม่ได้`,
      "ลบตอนนี้",
    );
    if (!confirmed) {
      return;
    }
    const result = await deleteEpisode(episode.ID);
    if (result.status) {
      setEpisodes((all) => all?.filter(({ ID }) => ID !== episode.ID));
      showSuccess("ลบตอนแล้ว");
    } else {
      showError(errorText(result.message, "ลบไม่สำเร็จ ลองใหม่อีกครั้ง"));
    }
  };

  return (
    <section className="panel publish-episodes">
      <div className="publish-episodes-head">
        <h2 className="section-title">ตอนทั้งหมด</h2>
        <Link
          to="/Publish_Episodes"
          className="btn"
          onClick={() => setSelectedCartoonId(cartoonId)}
        >
          เพิ่มตอน
        </Link>
      </div>
      {episodes?.length === 0 && <p>ยังไม่มีตอน กด "เพิ่มตอน" เพื่อเริ่มตอนแรก</p>}
      <ul className="publish-list">
        {episodes?.map((episode) => (
          <li key={episode.ID}>
            <img className="cover" src={episode.Thumbnail} alt="" />
            <div className="publish-text">
              <h3>
                ตอนที่ {episode.Epnumber} {episode.Title}
              </h3>
              <p>
                {episode.Price === 0 ? "อ่านฟรี" : `${episode.Price} เหรียญ`}
              </p>
            </div>
            <Link
              to={`/Publish_Episodes?edit=${episode.ID}`}
              className="btn btn--black"
              aria-label={`แก้ไขตอนที่ ${episode.Epnumber}`}
            >
              แก้ไข
            </Link>
            <button
              type="button"
              className="btn btn--text"
              aria-label={`ลบตอนที่ ${episode.Epnumber}`}
              onClick={() => remove(episode)}
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default EpisodeManager;
