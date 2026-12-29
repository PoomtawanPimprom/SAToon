import { message } from "antd";

/** Success and error toasts; render `contextHolder` somewhere in the page. */
export function useStatusMessage() {
  const [messageApi, contextHolder] = message.useMessage();

  const showSuccess = (text: string) =>
    messageApi.open({
      type: "success",
      content: <span style={{ color: "green" }}>{text}</span>,
    });

  const showError = (text: string) =>
    messageApi.open({
      type: "error",
      content: <span style={{ color: "red" }}>{text}</span>,
    });

  return { contextHolder, showSuccess, showError };
}
