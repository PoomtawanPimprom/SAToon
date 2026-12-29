import { useMemberItems } from "../../hooks/useMemberItems";
import { getReadingHistory } from "../../services/https/bookshelf";
import { cartoonPath, episodePath } from "../../utils/paths";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfHistory() {
  const cartoons = useMemberItems(getReadingHistory);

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
          to={
            cartoon.EpisodeID
              ? episodePath(cartoon.ID, cartoon.EpisodeID)
              : cartoonPath(cartoon.ID)
          }
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfHistory;
