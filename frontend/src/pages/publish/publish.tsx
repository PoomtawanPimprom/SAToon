import { ConfigProvider, Button } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import Topmenu from "../component/topmenu";
import "./styles/publish.css";
import { mainTheme } from "../../constants/theme";
import { useMemberItems } from "../../hooks/useMemberItems";
import { getCartoonsByMember } from "../../services/https/cartoons";
import { setSelectedCartoonId } from "../../utils/session";

function Publish() {
  const navigate = useNavigate();
  const cartoons = useMemberItems(getCartoonsByMember);

  const openCreateEpisode = (cartoonId: number) => {
    setSelectedCartoonId(cartoonId);
    navigate("/Publish_Episodes");
  };

  return (
    <ConfigProvider theme={mainTheme}>
      <div>
        <Topmenu />
        <div className="Publish">
          <div className="Publish-flex-on-top">
            <div className="Publish-text-on-top">Choose Series</div>
            <div>
              <Button
                type="primary"
                style={{ backgroundColor: "#997FE1" }}
                shape="round"
                size="large"
                onClick={() => navigate("/Publish_Series")}
              >
                + Create Series
              </Button>
            </div>
          </div>
          <div className="Publish-flex-content">
            {cartoons.map((cartoon) => (
              <div className="Publish-series" key={cartoon.ID}>
                <div className="Publish-set1">
                  <img
                    className="Publish-series-thumbnail-png"
                    src={cartoon.Square_Thumbnail}
                    alt={`Thumbnail for ${cartoon.Title}`}
                  />

                  <div className="Publish-text">
                    <div className="Publish-text-name">{cartoon.Title}</div>
                    <div className="Publish-text-date">
                      {dayjs(cartoon.CreatedAt).format("DD/MM/YYYY-h:mm A")}
                    </div>
                  </div>
                </div>
                <div className="Publish-button">
                  <Button
                    style={{ backgroundColor: "#997FE1" }}
                    type="primary"
                    shape="round"
                    size="large"
                    onClick={() => openCreateEpisode(cartoon.ID)}
                  >
                    + Create Episodes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}

export default Publish;
