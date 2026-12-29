import { useMemberItems } from "../../hooks/useMemberItems";
import { getBoughtEpisodes } from "../../services/https/bookshelf";
import { episodePath } from "../../utils/paths";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfBought() {
  const episodes = useMemberItems(getBoughtEpisodes);

  return (
    <BookshelfLayout
      isEmpty={episodes?.length === 0}
      emptyText="ยังไม่ได้ซื้อตอนไหน ตอนที่ซื้อแล้วจะมาอยู่ตรงนี้ กลับมาอ่านได้ตลอด"
    >
      {/* The API can return the same episode twice, so IDs are not unique. */}
      {episodes?.map((episode, index) => (
        <BookshelfItem
          key={index}
          title={episode.Title}
          thumbnail={episode.Thumbnail}
          note={`ตอนที่ ${episode.Epnumber}`}
          to={episodePath(episode.CartoonID ?? 0, episode.ID)}
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfBought;
