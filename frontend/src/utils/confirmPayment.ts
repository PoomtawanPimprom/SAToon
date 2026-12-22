import Swal from "sweetalert2";

/** Asks the user to confirm a payment; resolves to true when accepted. */
export async function confirmPayment(
  title: string,
  text: string,
): Promise<boolean> {
  const result = await Swal.fire({
    title,
    text,
    icon: "info",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Confirm",
  });
  return result.isConfirmed;
}

/** Shows the receipt, then reloads the page to refresh the coin balance. */
export function showPaymentSuccess(text: string) {
  Swal.fire("ชำระสำเร็จ!", text, "success");
  setTimeout(() => window.location.reload(), 800);
}

export function showPaymentError(text: string | undefined) {
  Swal.fire("ชำระไม่สำเร็จ", text, "error");
}

export function showTopUpRequested(coins: number) {
  Swal.fire(
    "ส่งคำขอแล้ว",
    `คุณจะได้รับ coin จำนวน ${coins} เมื่อผู้ดูแลยืนยันการชำระเงิน`,
    "success",
  );
}
