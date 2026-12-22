import { useState, useEffect } from "react";
import "./styles/header.css";
import "./styles/content.css";
import { Layout, ConfigProvider } from "antd";

import Topmenu from "../component/topmenu";
import { mainTheme, navigationHeaderStyle } from "../../constants/theme";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { CoinPackage } from "../../interfaces/models";
import { getCoinPackages, requestTopUp } from "../../services/https/coins";
import { confirmPayment, showPaymentError, showTopUpRequested } from "../../utils/confirmPayment";

const { Header } = Layout;

function BuyCoin() {
  const member = useCurrentMember();
  const [packages, setPackages] = useState<CoinPackage[]>([]);

  useEffect(() => {
    const loadPackages = async () => {
      const result = await getCoinPackages();
      if (result) {
        setPackages(result);
      }
    };
    loadPackages();
  }, []);

  const handleBuy = async (coinPackage: CoinPackage) => {
    const confirmed = await confirmPayment(
      "คุณต้องการชำระเงิน?",
      `คุณต้องการจ่ายชำระจำนวน THB ${coinPackage.Price}`,
    );
    if (!confirmed) {
      return;
    }
    const result = await requestTopUp(member?.ID, coinPackage.ID);
    if (result.status) {
      showTopUpRequested(coinPackage.Coin);
    } else {
      showPaymentError(result.message);
    }
  };

  return (
    <ConfigProvider theme={mainTheme}>
      <Layout className="layout">
        <Header style={navigationHeaderStyle}>
          <Topmenu />
        </Header>
        <div id="grad1">
          <div className="box3-4">
            <div className="box3">
              <div className="group">
                <div className="overlap">
                  <div className="overlap-group">
                    <div className="text-wrapper">เหรียญของฉัน</div>
                    <div className="my-coin">
                      <div className="div-wrapper">
                        <div className="div">{member?.Coins}</div>
                      </div>
                    </div>
                  </div>
                  <img
                    className="image"
                    alt="Image"
                    src={require("./pictures/image-4.png")}
                  />
                </div>
              </div>
            </div>
            <div className="box4">
              <div className="box4-content">
                {packages.map((p) => (
                  <div
                    key={p.ID}
                    onClick={() => handleBuy(p)}
                    className="box4-flex"
                  >
                    <div className="box">
                      <div className="group">
                        <div className="overlap-group">
                          <div className="rectangle">
                            <div className="box4-text">THB {p.Price}</div>
                          </div>
                          <div className="overlap">
                            <div className="text-wrapper">{p.Coin}</div>
                            <img
                              className="image"
                              alt="Image"
                              src={require("./pictures/image-4.png")}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="satoon-footer">
              <img
                className="satoon-img2"
                src={require("./pictures/logo.png")}
              />
            </div>
          </div>
        </div>
      </Layout>
    </ConfigProvider>
  );
}

export default BuyCoin;
