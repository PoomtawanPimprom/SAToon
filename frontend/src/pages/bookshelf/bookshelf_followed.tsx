import { useMemberItems } from "../../hooks/useMemberItems";
import { getFollowedCartoons } from "../../services/https/bookshelf";
import { cartoonPath } from "../../utils/paths";
import BookshelfItem from "./component/BookshelfItem";
import BookshelfLayout from "./component/BookshelfLayout";

function BookshelfFollowed() {
  const cartoons = useMemberItems(getFollowedCartoons);

  return (
    <BookshelfLayout
      isEmpty={cartoons?.length === 0}
      emptyText='ยังไม่ได้ติดตามเรื่องไหน กด "ติดตาม" ในหน้าเรื่องที่ชอบ แล้วเรื่องนั้นจะมาอยู่ตรงนี้'
    >
      {/* The API can return the same cartoon twice, so IDs are not unique. */}
      {cartoons?.map((cartoon, index) => (
        <BookshelfItem
          key={index}
          title={cartoon.Title}
          thumbnail={cartoon.Square_Thumbnail}
          to={cartoonPath(cartoon.ID)}
        />
      ))}
    </BookshelfLayout>
  );
}

export default BookshelfFollowed;
