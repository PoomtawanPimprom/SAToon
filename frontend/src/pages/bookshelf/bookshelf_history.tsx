import { useNavigate } from "react-router";
import { useMemberItems } from "../../hooks/useMemberItems";
import { getReadingHistory } from "../../services/https/bookshelf";
import { setSelectedCartoonId } from "../../utils/session";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfHistory() {
  const navigate = useNavigate();
  const cartoons = useMemberItems(getReadingHistory);

  const openCartoon = (cartoonId: number) => {
    setSelectedCartoonId(cartoonId);
    navigate("/Home/cartoon");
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
          createdAt={cartoon.Datetime}
          onClick={() => openCartoon(cartoon.ID)}
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfHistory;
