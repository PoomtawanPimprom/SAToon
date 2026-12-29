import { useNavigate } from "react-router";
import { useMemberItems } from "../../hooks/useMemberItems";
import { ReadCartoon } from "../../interfaces/models";
import { getReadingHistory } from "../../services/https/bookshelf";
import { setSelectedCartoonId, setSelectedEpisodeId } from "../../utils/session";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfHistory() {
  const navigate = useNavigate();
  const cartoons = useMemberItems(getReadingHistory);

  const continueReading = (cartoon: ReadCartoon) => {
    setSelectedCartoonId(cartoon.ID);
    if (cartoon.EpisodeID) {
      setSelectedEpisodeId(cartoon.EpisodeID);
      navigate("/Home/cartoon/episodes");
    } else {
      navigate("/Home/cartoon");
    }
  };

  return (
    <BookshelfLayout
      isEmpty={cartoons?.length === 0}
      emptyText="ยังไม่มีประวัติการอ่าน เปิดอ่านสักตอน แล้วเรื่องนั้นจะมาอยู่ตรงนี้"
    >
      {cartoons?.map((cartoon) => (
        <BookshelfItem
          key={cartoon.ID}
          title={cartoon.Title}
          thumbnail={cartoon.Square_Thumbnail}
          note={
            cartoon.EpisodeID
              ? `อ่านต่อ ตอนที่ ${cartoon.Epnumber}`
              : "เปิดหน้าเรื่อง"
          }
          onClick={() => continueReading(cartoon)}
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfHistory;
