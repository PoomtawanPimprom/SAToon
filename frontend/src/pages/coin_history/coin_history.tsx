import dayjs from "dayjs";
import { Link } from "react-router";
import "./styles/coin_history.css";
import PageShell from "../component/PageShell";
import { useMemberItems } from "../../hooks/useMemberItems";
import { CoinEntry } from "../../interfaces/models";
import { getCoinHistory } from "../../services/https/coins";
import { cartoonPath } from "../../utils/paths";

const STATUS = {
  pending: "รอผู้ดูแลยืนยัน",
  approved: "เหรียญเข้าแล้ว",
  rejected: "ถูกปฏิเสธ",
};

const formatCoins = (coins: number) =>
  `${coins > 0 ? "+" : ""}${coins.toLocaleString()}`;

const renderTitle = (entry: CoinEntry) =>
  entry.Kind === "topup" ? (
    `เติมเหรียญ ${entry.Baht?.toLocaleString()} บาท`
  ) : (
    <>
      {entry.Kind === "purchase" ? "ซื้อ" : "ขายได้"}{" "}
      <Link to={cartoonPath(entry.CartoonID ?? 0)}>{entry.CartoonTitle}</Link>{" "}
      ตอนที่ {entry.Epnumber}
    </>
  );

/** The top-ups, purchases and sales of the member. */
function CoinHistory() {
  const entries = useMemberItems(getCoinHistory);

  return (
    <PageShell
      hero={
        <div className="title-bar">
          <h1 className="page-title">ประวัติเหรียญ</h1>
          <Link to="/Buycoin" className="btn btn--white">
            เติมเหรียญ
          </Link>
        </div>
      }
    >
      <section className="panel">
        {entries?.length === 0 && (
          <p>ยังไม่มีรายการ เติมเหรียญหรือซื้อตอนแล้วจะมาอยู่ตรงนี้</p>
        )}
        <ul className="coin-history">
          {entries?.map((entry, index) => {
            const isOpen = entry.Status && entry.Status !== "approved";
            return (
              <li key={index}>
                <div className="coin-history-text">
                  <p className="coin-history-title">{renderTitle(entry)}</p>
                  <p className="coin-history-date">
                    {dayjs(entry.At).format("DD/MM/YYYY HH:mm")}
                  </p>
                </div>
                <div
                  className={`coin-history-coins ${
                    isOpen ? "coin-history-coins--open" : ""
                  }`}
                >
                  <p className="coin-history-amount">
                    {formatCoins(entry.Coins)}
                  </p>
                  {entry.Status && (
                    <p className="coin-history-status">
                      {STATUS[entry.Status]}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </PageShell>
  );
}

export default CoinHistory;
