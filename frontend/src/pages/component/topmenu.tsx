import { useState, useEffect } from "react";
import { Dropdown } from "antd";
import { Link, useLocation, useNavigate } from "react-router";
import "./styles/topmenu.css";
import NotificationBell from "./NotificationBell";
import { getMemberByUsername } from "../../services/https/members";
import { loginPath } from "../../utils/paths";
import { endSession, getUsername, isLoggedIn } from "../../utils/session";

const PAGES = [
  { label: "หน้าแรก", path: "/Home", section: "/home" },
  { label: "ชั้นหนังสือ", path: "/Bookshelf/Followed", section: "/bookshelf" },
];

function Topmenu() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const currentPath = pathname.toLowerCase();
  const [coins, setCoins] = useState<number | null>(null);
  const [memberId, setMemberId] = useState<number>();
  const [isAdmin, setIsAdmin] = useState(false);

  // No dependency list on purpose: the balance is refreshed on every render.
  useEffect(() => {
    if (!isLoggedIn()) {
      return;
    }
    const loadCoins = async () => {
      const member = await getMemberByUsername(getUsername());
      if (member) {
        setMemberId(member.ID);
        setCoins(member.Coins);
        setIsAdmin(Boolean(member.IsAdmin));
      }
    };
    loadCoins();
  });

  const logOut = () => {
    endSession();
    navigate("/Home");
  };

  const menuItems = [
    {
      key: "account",
      label: "บัญชีของฉัน",
      onClick: () => navigate("/Account"),
    },
    {
      key: "coins",
      label: "ประวัติเหรียญ",
      onClick: () => navigate("/Coins"),
    },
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
    <header className="topmenu">
      <Link to="/Home" className="topmenu-logo">
        <img src={require("./pictures/logo.png")} alt="SAToon หน้าแรก" />
      </Link>
      <nav className="topmenu-pages" aria-label="เมนูหลัก">
        {PAGES.map(({ label, path, section }) => (
          <Link
            key={path}
            to={path}
            className="topmenu-link"
            aria-current={currentPath.startsWith(section) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {isLoggedIn() ? (
        <div className="topmenu-actions">
          <Link
            to="/Buycoin"
            className="topmenu-coins"
            aria-label={`คุณมี ${coins ?? 0} เหรียญ เติมเหรียญ`}
          >
            <img src={require("./pictures/image-4.png")} alt="" />
            {coins}
          </Link>
          <Link to="/Publish" className="btn topmenu-publish">
            เผยแพร่ผลงาน
          </Link>
          <NotificationBell memberId={memberId} />
          <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
            <button type="button" className="topmenu-round" aria-label="เมนู">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </Dropdown>
        </div>
      ) : (
        <div className="topmenu-actions">
          <Link to="/Register" className="topmenu-link">
            สมัครสมาชิก
          </Link>
          <Link
            to={loginPath(pathname + search)}
            className="btn topmenu-publish"
          >
            เข้าสู่ระบบ
          </Link>
        </div>
      )}
    </header>
  );
}

export default Topmenu;
