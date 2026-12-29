interface BookshelfItemProps {
  title: string;
  thumbnail: string;
  /** A line below the title. */
  note?: string;
  onClick: () => void;
}

function BookshelfItem({
  title,
  thumbnail,
  note,
  onClick,
}: BookshelfItemProps) {
  return (
    <button type="button" className="shelf-item" onClick={onClick}>
      <img className="cover" src={thumbnail} alt="" />
      <span className="shelf-item-text">
        <span className="shelf-item-title">{title}</span>
        {note && <span className="shelf-item-note">{note}</span>}
      </span>
    </button>
  );
}

export default BookshelfItem;
