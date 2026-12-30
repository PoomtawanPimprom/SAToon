import { useEffect, useRef } from "react";
import { EASE_OUT, playOnce } from "../../utils/motion";

/** The balance in the menu. The coin turns over when the balance changes. */
function CoinBalance({ coins }: { coins: number | null }) {
  const coin = useRef<HTMLImageElement>(null);
  const shown = useRef(coins);

  useEffect(() => {
    if (shown.current !== null && shown.current !== coins) {
      playOnce(coin.current, [
        { transform: "rotateY(180deg)", easing: EASE_OUT },
        { transform: "none" },
      ]);
    }
    shown.current = coins;
  }, [coins]);

  return (
    <>
      <img ref={coin} src={require("./pictures/image-4.png")} alt="" />
      {coins}
    </>
  );
}

export default CoinBalance;
