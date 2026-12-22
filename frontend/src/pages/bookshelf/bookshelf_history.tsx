import { useNavigate } from "react-router-dom";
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
    <BookshelfLayout title="ประวัติการอ่าน">
      <div className="info-box-Area">
        {cartoons.map((cartoon) => (
          <BookshelfItem
            key={cartoon.ID}
            title={cartoon.Title}
            thumbnail={cartoon.Square_Thumbnail}
            createdAt={cartoon.Datetime}
            onClick={() => openCartoon(cartoon.ID)}
          />
        ))}
      </div>
    </BookshelfLayout>
  );
}

export default BookshelfHistory;
