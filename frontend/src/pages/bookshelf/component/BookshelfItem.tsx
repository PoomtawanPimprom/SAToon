import { Link } from "react-router";

interface BookshelfItemProps {
  title: string;
  thumbnail: string;
  /** A line below the title. */
  note?: string;
  /** Address of the page to open. */
  to: string;
}

function BookshelfItem({
  title,
  thumbnail,
  note,
  to,
}: BookshelfItemProps) {
  return (
    <Link className="shelf-item" to={to}>
      <img className="cover" src={thumbnail} alt="" />
      <span className="shelf-item-text">
        <span className="shelf-item-title">{title}</span>
        {note && <span className="shelf-item-note">{note}</span>}
      </span>
    </Link>
  );
}

export default BookshelfItem;
