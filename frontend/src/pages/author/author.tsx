import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import PageShell from "../component/PageShell";
import CartoonCard from "../dashboard/component/CartoonCard";
import "../dashboard/style/style.css";
import { useGenres } from "../../hooks/useGenres";
import { Author } from "../../interfaces/models";
import { getAuthor } from "../../services/https/cartoons";

/** All cartoons of one member. */
function AuthorPage() {
  const { authorId } = useParams();
  const genreOf = useGenres();
  const [author, setAuthor] = useState<Author | null>();

  useEffect(() => {
    let isCurrent = true;
    getAuthor(authorId).then(
      (result) => isCurrent && setAuthor(result || null),
    );
    return () => {
      isCurrent = false;
    };
  }, [authorId]);

  if (author === null) {
    return (
      <PageShell hero={<h1 className="page-title">ไม่เจอนักวาดคนนี้</h1>}>
        <section className="panel empty">
          <p>นักวาดคนนี้อาจลบผลงานไปแล้ว หรือลิงก์ไม่ครบ</p>
          <Link to="/Home" className="btn">
            ดูเรื่องทั้งหมด
          </Link>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell
      hero={
        author && (
          <>
            <h1 className="page-title">{author.Username}</h1>
            <p>ลงไว้ {author.Cartoons.length} เรื่องบน SAToon</p>
          </>
        )
      }
    >
      <section className="panel">
        <div className="home-all">
          {author?.Cartoons.map((cartoon) => (
            <CartoonCard
              key={cartoon.ID}
              cartoon={cartoon}
              genre={genreOf(cartoon)}
            />
          ))}
        </div>
      </section>
    </PageShell>
  );
}

export default AuthorPage;
