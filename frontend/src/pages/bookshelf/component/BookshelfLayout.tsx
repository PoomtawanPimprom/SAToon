import { ReactNode } from "react";
import { Link } from "react-router";
import "../style/bookshelf.css";
import PageShell from "../../component/PageShell";
import Menubookshelf from "./menubookshelf";

interface BookshelfLayoutProps {
  isEmpty: boolean;
  /** Tells how to fill the shelf while it is empty. */
  emptyText: string;
  children: ReactNode;
}

/** Frame shared by the followed, history and bought pages. */
function BookshelfLayout({
  isEmpty,
  emptyText,
  children,
}: BookshelfLayoutProps) {
  return (
    <PageShell
      hero={
        <>
          <h1 className="page-title">ชั้นหนังสือ</h1>
          <Menubookshelf />
        </>
      }
    >
      <section className="panel">
        {isEmpty ? (
          <div className="empty">
            <p>{emptyText}</p>
            <Link to="/Home" className="btn">
              เลือกการ์ตูน
            </Link>
          </div>
        ) : (
          <div className="shelf">{children}</div>
        )}
      </section>
    </PageShell>
  );
}

export default BookshelfLayout;
