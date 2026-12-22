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
    <div className="info-box" onClick={onClick}>
      <div className="img-infobox">
        <img src={thumbnail} width={190} height={190} />
      </div>
      <div className="text-infobox">
        <h1>{title}</h1>
        <br></br>
        {createdAt !== undefined && (
          <h3>สร้างเมื่อ : {dayjs(createdAt).format("DD/MM/YYYY")}</h3>
        )}
      </div>
      <div className="EpisodeNumber-infobox">
        <h1></h1>
      </div>
    </div>
  );
}

export default BookshelfItem;
