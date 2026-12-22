import { useNavigate } from "react-router-dom";
import { useMemberItems } from "../../hooks/useMemberItems";
import { getFollowedCartoons } from "../../services/https/bookshelf";
import { setSelectedCartoonId } from "../../utils/session";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfFollowed() {
  const navigate = useNavigate();
  const cartoons = useMemberItems(getFollowedCartoons);

  const openCartoon = (cartoonId: number) => {
    setSelectedCartoonId(cartoonId);
    navigate("/Home/cartoon");
  };

  return (
    <BookshelfLayout title="การ์ตูนที่ติดตาม">
      <div className="info-box-Area">
        {/* The API can return the same cartoon twice, so IDs are not unique. */}
        {cartoons.map((cartoon, index) => (
          <BookshelfItem
            key={index}
            title={cartoon.Title}
            thumbnail={cartoon.Square_Thumbnail}
            createdAt={cartoon.CreatedAt}
            onClick={() => openCartoon(cartoon.ID)}
          />
        ))}
      </div>
    </BookshelfLayout>
  );
}

export default BookshelfFollowed;
