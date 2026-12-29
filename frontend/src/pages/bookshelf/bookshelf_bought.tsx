import { useNavigate } from "react-router";
import { useMemberItems } from "../../hooks/useMemberItems";
import { getBoughtEpisodes } from "../../services/https/bookshelf";
import { setSelectedEpisodeId } from "../../utils/session";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfBought() {
  const navigate = useNavigate();
  const episodes = useMemberItems(getBoughtEpisodes);

  const openEpisode = (episodeId: number) => {
    setSelectedEpisodeId(episodeId);
    navigate("/Home/cartoon/episodes");
  };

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
          onClick={() => openEpisode(episode.ID)}
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfBought;
