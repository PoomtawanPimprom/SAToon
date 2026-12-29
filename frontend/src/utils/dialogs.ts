import Swal from "sweetalert2";

/** Dialogs with the buttons and colours of the site. */
const dialog = Swal.mixin({
  buttonsStyling: false,
  confirmButtonText: "ตกลง",
  customClass: {
    popup: "dialog",
    actions: "dialog-actions",
    confirmButton: "btn",
    cancelButton: "btn btn--text",
  },
});

/** Asks the user to confirm an action; resolves to true when accepted. */
export async function confirmDialog(
  title: string,
  text: string,
  action: string,
): Promise<boolean> {
  const result = await dialog.fire({
    title,
    text,
    showCancelButton: true,
    confirmButtonText: action,
    cancelButtonText: "ยกเลิก",
  });
  return result.isConfirmed;
}

/** Shows the receipt, then reloads the page to refresh the coin balance. */
export function showPaymentSuccess(text: string) {
  dialog.fire("ชำระสำเร็จ!", text, "success");
  setTimeout(() => window.location.reload(), 800);
}

export function showPaymentError(text: string | undefined) {
  dialog.fire("ชำระไม่สำเร็จ", text, "error");
}

export function showTopUpRequested(coins: number) {
  dialog.fire(
    "ส่งคำขอแล้ว",
    `คุณจะได้รับ ${coins.toLocaleString()} เหรียญ เมื่อผู้ดูแลยืนยันการชำระเงิน ดูสถานะได้ที่ประวัติเหรียญ`,
    "success",
  );
}
