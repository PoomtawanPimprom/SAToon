import { useState, useEffect } from "react";
import { Link } from "react-router";
import PageShell from "../component/PageShell";
import Eyes from "../component/Eyes";
import "./style/style.css";
import CartoonCard from "./component/CartoonCard";
import { useGenres } from "../../hooks/useGenres";
import { useTopRatedCartoon } from "../../hooks/useTopRatedCartoon";
import { Cartoon } from "../../interfaces/models";
import { getAllCartoons } from "../../services/https/cartoons";

interface SearchHeroProps {
  cartoons: Cartoon[];
  genreOf: (cartoon: Cartoon) => string | undefined;
}

/**
 * Shows the top 3, or the cartoons that match the search. The search is kept
 * here because the menu loads the coin balance on every render of the page.
 */
function SearchHero({ cartoons, genreOf }: SearchHeroProps) {
  const [search, setSearch] = useState("");
  const first = useTopRatedCartoon(1);
  const second = useTopRatedCartoon(2);
  const third = useTopRatedCartoon(3);

  const query = search.trim().toLowerCase();
  const found = cartoons.filter(({ Title }) =>
    Title.toLowerCase().includes(query),
  );

  return (
    <>
      <div className="home-hero">
        <div className="home-search">
          <h1 className="home-title">
            <span>วันนี้ส่อง</span>
            <span>เรื่องไหนดี</span>
          </h1>
          <label htmlFor="search">พิมพ์ชื่อเรื่องที่อยากอ่าน</label>
          <input
            id="search"
            type="search"
            placeholder="เช่น Naruto"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Eyes className="home-eyes" />
      </div>
      <h2 className="home-top-title" aria-live="polite">
        {query ? "ผลการค้นหา" : "3 เรื่องที่คนถูกใจมากที่สุด"}
      </h2>
      <div className="home-top">
        {query
          ? found.map((cartoon) => (
              <CartoonCard
                key={cartoon.ID}
                cartoon={cartoon}
                genre={genreOf(cartoon)}
                large
              />
            ))
          : [first, second, third].map(
              (cartoon, index) =>
                cartoon &&
                cartoon.ID > 0 && (
                  <CartoonCard
                    key={cartoon.ID}
                    cartoon={cartoon}
                    genre={genreOf(cartoon)}
                    rank={index + 1}
                    large
                  />
                ),
            )}
        {query && found.length === 0 && (
          <p className="home-not-found">
            ส่องแล้วไม่เจอเรื่องนี้ ลองพิมพ์ชื่ออื่น หรือเลือกจากรายการด้านล่าง
          </p>
        )}
      </div>
    </>
  );
}

function Dashboard() {
  const [cartoons, setCartoons] = useState<Cartoon[]>([]);
  const genreOf = useGenres();

  useEffect(() => {
    const loadCartoons = async () => {
      const result = await getAllCartoons();
      if (result) {
        setCartoons(result);
      }
    };
    loadCartoons();
  }, []);

  return (
    <PageShell
      className="home"
      hero={<SearchHero cartoons={cartoons} genreOf={genreOf} />}
    >
      <h2 className="section-title home-all-title">ทุกเรื่องบน SAToon</h2>
      <div className="home-all">
        {cartoons.map((cartoon) => (
          <CartoonCard
            key={cartoon.ID}
            cartoon={cartoon}
            genre={genreOf(cartoon)}
          />
        ))}
        <div className="home-publish">
          <p>มีเรื่องของตัวเองไหม</p>
          <Link to="/Publish" className="btn btn--black">
            เผยแพร่ผลงาน
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

export default Dashboard;
