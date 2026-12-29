import dayjs from "dayjs";
import { Link, useNavigate } from "react-router";
import PageShell from "../component/PageShell";
import "./styles/publish.css";
import { useMemberItems } from "../../hooks/useMemberItems";
import { getCartoonsByMember } from "../../services/https/cartoons";
import { setSelectedCartoonId } from "../../utils/session";

function Publish() {
  const navigate = useNavigate();
  const cartoons = useMemberItems(getCartoonsByMember);

  const openCreateEpisode = (cartoonId: number) => {
    setSelectedCartoonId(cartoonId);
    navigate("/Publish_Episodes");
  };

  return (
    <PageShell
      hero={
        <div className="publish-hero">
          <h1 className="page-title">ผลงานของฉัน</h1>
          <Link to="/Publish_Series" className="btn btn--white">
            สร้างเรื่องใหม่
          </Link>
        </div>
      }
    >
      <section className="panel">
        {cartoons?.length === 0 && (
          <p>ยังไม่มีผลงาน กด "สร้างเรื่องใหม่" เพื่อเริ่มเรื่องแรก</p>
        )}
        <ul className="publish-list">
          {cartoons?.map((cartoon) => (
            <li key={cartoon.ID}>
              <img className="cover" src={cartoon.Square_Thumbnail} alt="" />
              <div className="publish-text">
                <h2>{cartoon.Title}</h2>
                <p>สร้างเมื่อ {dayjs(cartoon.CreatedAt).format("DD/MM/YYYY")}</p>
                <p>
                  {cartoon.Sales === 0
                    ? "ยังไม่มีคนซื้อ"
                    : `ขายได้ ${cartoon.Sales} ครั้ง ได้ ${cartoon.Earned} เหรียญ`}
                </p>
              </div>
              <button
                type="button"
                className="btn"
                aria-label={`เพิ่มตอนของ ${cartoon.Title}`}
                onClick={() => openCreateEpisode(cartoon.ID)}
              >
                เพิ่มตอน
              </button>
              <Link
                to={`/Publish_Series?edit=${cartoon.ID}`}
                className="btn btn--black"
                aria-label={`แก้ไข ${cartoon.Title}`}
              >
                แก้ไข
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

export default Publish;
