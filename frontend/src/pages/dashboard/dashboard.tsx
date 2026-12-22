import { useState, useEffect } from "react";
import { Layout } from "antd";
import { useNavigate } from "react-router-dom";
import PageHeader from "../component/PageHeader";
import "./style/style.css";
import TopRatedCard from "./component/TopRatedCard";
import { useTopRatedCartoon } from "../../hooks/useTopRatedCartoon";
import { Cartoon } from "../../interfaces/models";
import { getAllCartoons } from "../../services/https/cartoons";
import { setSelectedCartoonId } from "../../utils/session";

function Dashboard() {
  const navigate = useNavigate();
  const [cartoons, setCartoons] = useState<Cartoon[]>([]);
  const first = useTopRatedCartoon(1);
  const second = useTopRatedCartoon(2);
  const third = useTopRatedCartoon(3);

  useEffect(() => {
    const loadCartoons = async () => {
      const result = await getAllCartoons();
      if (result) {
        setCartoons(result);
      }
    };
    loadCartoons();
  }, []);

  const openCartoon = (cartoonId: number | undefined) => {
    setSelectedCartoonId(cartoonId);
    navigate("/Home/cartoon");
  };

  return (
    <Layout>
      <PageHeader />
      <Layout.Content
        style={{ padding: "10px 10px 10px 10px", height: "100%" }}
        className="dashboardbackgroud"
      >
        <div className="dashboardbackgroud">
          <div className="alltop">
            <div className="dashboardmain">
              <div className="imageshow">
                <img
                  className="imageshowimage"
                  src={first?.Horizontal_Thumbnail}
                  alt="search--v1"
                />
              </div>
              <div className="infotop">
                <div className="infotopbox">
                  <div className="info">
                    <h1 className="toonname">{first?.Title}</h1>
                    <br></br>
                    <div className="detailinfodash">
                      <p className="infodashdt">{first?.Summary}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top 3 */}
          <div className="ratingshowmain">
            <div className="boxratingshowmain">
              <div className="ratinghead">
                <span className="headrating">Top 3 </span>
                <span className="headrating2"> weekly✨</span>
              </div>
              <div className="row">
                <div className="cartoon">
                  <TopRatedCard
                    rank={1}
                    cartoon={first}
                    onClick={() => openCartoon(first?.ID)}
                  />
                  <TopRatedCard
                    rank={2}
                    cartoon={second}
                    onClick={() => openCartoon(second?.ID)}
                  />
                  <TopRatedCard
                    rank={3}
                    cartoon={third}
                    onClick={() => openCartoon(third?.ID)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* All cartoons */}
          <div className="cartoonlistshowdashboad">
            <div className="boxcartoonlistshowdashboad">
              <div className="cartoonlistshowdashboadhead">
                <h1 className="headcartoonlistshowdashboad">Cartoon</h1>
              </div>

              <div className="remforslidebarcartoonlistshowdashboad">
                <div className="listcartoonlistshowdashboad">
                  {cartoons.map((cartoon) => (
                    <div
                      key={cartoon.ID}
                      className="listboxcartoonlistshowdashboad"
                      onClick={() => openCartoon(cartoon.ID)}
                    >
                      <div className="listshowdashboad">
                        <div className="coverpage1">
                          <img
                            className="coverpage1"
                            src={cartoon.Square_Thumbnail}
                            alt="search--v1"
                          />
                        </div>
                        <div className="infotoonlist1">
                          <h2 className="toonnamelist1">{cartoon.Title}</h2>
                          <h1 className="EP1"> </h1>
                        </div>
                      </div>
                    </div>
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

export default Dashboard;
