import { useState, useEffect } from "react";
import "./styles/header1.css";
import { useNavigate } from "react-router";
import { Layout, ConfigProvider, Button, Dropdown } from "antd";
import { mainTheme, navigationHeaderStyle } from "../../constants/theme";
import { getMemberByUsername } from "../../services/https/members";
import { endSession, getUsername } from "../../utils/session";

const { Header } = Layout;

function Topmenu() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // No dependency list on purpose: the balance is refreshed on every render.
  useEffect(() => {
    const loadCoins = async () => {
      const member = await getMemberByUsername(getUsername());
      if (member) {
        setCoins(member.Coins);
        setIsAdmin(Boolean(member.IsAdmin));
      }
    };
    loadCoins();
  });

  const logOut = () => {
    endSession();
    navigate("/");
  };

  const menuItems = [
    ...(isAdmin
      ? [
          {
            key: "topups",
            label: "อนุมัติการเติมเหรียญ",
            onClick: () => navigate("/Topups"),
          },
        ]
      : []),
    { key: "logout", label: "ออกจากระบบ", onClick: logOut },
  ];

  return (
    <ConfigProvider theme={mainTheme}>
      <Layout className="layout">
        <Header
          style={{ ...navigationHeaderStyle, padding: "0px 0px 0px 10px" }}
        >
          <div className="header-left-side">
            <div className="satoon">
              <img
                className="satoon-img"
                src={require("./pictures/logo.png")}
              />
            </div>
            <div className="search-input-on-top">
              <form id="form-header" action="">
                <div className="search-input">
                  <input type="search" required className="input-search-bar" />
                  <i className="fa fa-search">
                    <img
                      className="search-icon"
                      src="https://img.icons8.com/ios-filled/50/search--v1.png"
                      alt="search--v1"
                    />
                  </i>
                </div>
              </form>
            </div>

            <div className="text-on-top" onClick={() => navigate("/Home")}>
              Home
            </div>
            <div
              className="text-on-top"
              onClick={() => navigate("/Bookshelf/Followed")}
            >
              Bookshelf
            </div>
          </div>

          <div className="header-right-side">
            <div className="box">
              <div className="my-coin" onClick={() => navigate("/Buycoin")}>
                <div className="overlap-group">
                  <p className="element">
                    <span className="text-wrapper">{coins}</span>
                    <span className="span"> 🪙</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="image">
              <img
                className="profile"
                alt="Profile"
                src={require("./pictures/profile.png")}
              />
            </div>
            <div className="button-on-top">
              <Button
                type="primary"
                shape="round"
                size="large"
                onClick={() => navigate("/Publish")}
              >
                Publish
              </Button>
              <div className="box2">
                <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
                  <div className="burger" role="button" aria-label="เมนู">
                    <div className="rectangle" />
                    <div className="div" />
                    <div className="rectangle-2" />
                  </div>
                </Dropdown>
              </div>
            </div>
          </div>
        </Header>
      </Layout>
    </ConfigProvider>
  );
}

export default Topmenu;
