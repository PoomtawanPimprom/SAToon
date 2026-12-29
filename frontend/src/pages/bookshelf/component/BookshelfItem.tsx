import dayjs from "dayjs";

interface BookshelfItemProps {
  title: string;
  thumbnail: string;
  /** Leave out to hide the "created on" line. */
  createdAt?: string;
  onClick: () => void;
}

function BookshelfItem({
  title,
  thumbnail,
  createdAt,
  onClick,
}: BookshelfItemProps) {
  return (
    <button type="button" className="shelf-item" onClick={onClick}>
      <img className="cover" src={thumbnail} alt="" />
      <span className="shelf-item-text">
        <span className="shelf-item-title">{title}</span>
        {createdAt !== undefined && (
          <span className="shelf-item-date">
            สร้างเมื่อ {dayjs(createdAt).format("DD/MM/YYYY")}
          </span>
        )}
      </span>
    </button>
  );
}

export default BookshelfItem;
