import { useState, useEffect } from "react";
import { Layout } from "antd";
import { useNavigate } from "react-router";
import PageHeader from "../component/PageHeader";
import "./style/episodes.css";
import { Episode } from "../../interfaces/models";
import { getEpisodeById } from "../../services/https/episodes";
import { getSelectedEpisodeId } from "../../utils/session";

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

  return (
    <Layout>
      <PageHeader />

      {episodes.map((episode) => (
        <div className="bd1" key={episode.ID}>
          <div className="toon">
            {" "}
            <img src={episode.Pictures} />
          </div>
        </div>
      ))}

      <div className="movingpage">
        <div className="sub1movingpage">
          <a href="http://youtube.com" style={{ textDecoration: "none" }}>
            <div className="prevbt">
              <h1 className="prev"> {"<"}</h1>
            </div>
          </a>
          <div className="padinpage">
            <div className="pages">
              <div className="nump">
                <h2 className="n">1666</h2>
              </div>
              <div className="jumpbox">
                <div className="jump">
                  <span
                    className="jumpto"
                    onClick={() => navigate("/Home/cartoon/episodes/comment")}
                  >
                    jump to...
                  </span>
                </div>
              </div>
            </div>
          </div>
          <a href="http://youtube.com" style={{ textDecoration: "none" }}>
            <div className="nextbt">
              <h1 className="next"> {">"} </h1>
            </div>
          </a>
        </div>
      </div>
    </Layout>
  );
}

export default EpisodePage;
