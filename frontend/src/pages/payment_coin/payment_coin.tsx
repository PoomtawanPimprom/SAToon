import { useState, useEffect } from "react";
import { Link } from "react-router";
import "./styles/content.css";

import PageShell from "../component/PageShell";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { CoinPackage } from "../../interfaces/models";
import { getCoinPackages, requestTopUp } from "../../services/https/coins";
import {
  confirmDialog,
  showPaymentError,
  showTopUpRequested,
} from "../../utils/dialogs";

function BuyCoin() {
  const member = useCurrentMember();
  const [packages, setPackages] = useState<CoinPackage[]>([]);

  useEffect(() => {
    const loadPackages = async () => {
      const result = await getCoinPackages();
      if (result) {
        setPackages(result);
      }
    };
    loadPackages();
  }, []);

  const handleBuy = async (coinPackage: CoinPackage) => {
    const confirmed = await confirmDialog(
      `เติม ${coinPackage.Coin.toLocaleString()} เหรียญ?`,
      `ราคา ${coinPackage.Price.toLocaleString()} บาท เหรียญจะเข้าเมื่อผู้ดูแลยืนยันการชำระเงิน`,
      "ส่งคำขอ",
    );
    if (!confirmed) {
      return;
    }
    const result = await requestTopUp(member?.ID, coinPackage.ID);
    if (result.status) {
      showTopUpRequested(coinPackage.Coin);
    } else {
      showPaymentError(result.message);
    }
  };

  return (
    <PageShell
      hero={
        <>
          <h1 className="page-title">เติมเหรียญ</h1>
          <p className="coin-balance">
            ตอนนี้คุณมี {member?.Coins.toLocaleString()} เหรียญ{" "}
            <Link to="/Coins">ดูประวัติเหรียญ</Link>
          </p>
        </>
      }
    >
      <ul className="coin-packages">
        {packages.map((coinPackage) => (
          <li key={coinPackage.ID}>
            <p className="coin-amount">
              <img src={require("./pictures/image-4.png")} alt="" />
              {coinPackage.Coin.toLocaleString()}
              <span>เหรียญ</span>
            </p>
            <button
              type="button"
              className="btn"
              aria-label={`เติม ${coinPackage.Coin} เหรียญ ราคา ${coinPackage.Price} บาท`}
              onClick={() => handleBuy(coinPackage)}
            >
              {coinPackage.Price.toLocaleString()} บาท
            </button>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

export default BuyCoin;
