import { Link, useLocation } from "react-router";

const SHELVES = [
  { label: "การ์ตูนที่ติดตาม", path: "/Bookshelf/Followed" },
  { label: "ประวัติการอ่าน", path: "/Bookshelf/History" },
  { label: "ซื้อแล้ว", path: "/Bookshelf/Bought" },
];

function Menubookshelf() {
  const { pathname } = useLocation();
  // "/Bookshelf" alone shows the followed cartoons.
  const current = SHELVES.find(({ path }) => path === pathname) ?? SHELVES[0];

  return (
    <nav className="shelf-menu" aria-label="ชั้นหนังสือ">
      {SHELVES.map(({ label, path }) => (
        <Link
          key={path}
          to={path}
          aria-current={path === current.path ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
export default Menubookshelf;
