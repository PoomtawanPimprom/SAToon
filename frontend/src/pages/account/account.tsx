import { useState } from "react";
import { Form, Input } from "antd";
import "./styles/account.css";
import PageShell from "../component/PageShell";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { EmailPayload, PasswordPayload } from "../../interfaces/payloads";
import { updateEmail, updatePassword } from "../../services/https/members";
import { errorText } from "../../utils/errorText";
import { sameAs } from "../../utils/sameAs";
import { startSession } from "../../utils/session";

const currentPasswordItem = (
  <Form.Item
    name="CurrentPassword"
    label="รหัสผ่านปัจจุบัน"
    rules={[{ required: true, message: "กรอกรหัสผ่านปัจจุบัน" }]}
  >
    <Input.Password autoComplete="current-password" />
  </Form.Item>
);

/** Where members change their e-mail and password. */
function Account() {
  const member = useCurrentMember();
  const [newEmail, setNewEmail] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  const [emailForm] = Form.useForm<EmailPayload>();
  const [passwordForm] = Form.useForm<PasswordPayload>();
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const saveEmail = async (values: EmailPayload) => {
    setIsSaving(true);
    const result = await updateEmail(member?.ID, values);
    setIsSaving(false);
    if (result.status) {
      setNewEmail(result.message.Email);
      emailForm.resetFields();
      showSuccess("เปลี่ยนอีเมลแล้ว");
    } else {
      showError(errorText(result.message, "เปลี่ยนอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง"));
    }
  };

  const savePassword = async ({
    CurrentPassword,
    NewPassword,
  }: PasswordPayload) => {
    setIsSaving(true);
    const result = await updatePassword(member?.ID, {
      CurrentPassword,
      NewPassword,
    });
    setIsSaving(false);
    if (result.status) {
      startSession(result.message.Username, result.message.Token);
      passwordForm.resetFields();
      showSuccess("เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นต้องเข้าสู่ระบบใหม่");
    } else {
      showError(
        errorText(result.message, "เปลี่ยนรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง"),
      );
    }
  };

  return (
    <PageShell
      hero={
        <>
          <h1 className="page-title">บัญชีของฉัน</h1>
          <p>ชื่อผู้ใช้ {member?.Username}</p>
        </>
      }
    >
      {contextHolder}
      <div className="account-panels">
        <section className="panel">
          <h2 className="section-title">อีเมล</h2>
          <p className="account-email">
            ตอนนี้ใช้ {newEmail ?? member?.Email}
          </p>
          <Form
            form={emailForm}
            name="email"
            layout="vertical"
            requiredMark={false}
            onFinish={saveEmail}
          >
            <Form.Item
              name="Email"
              label="อีเมลใหม่"
              rules={[
                {
                  type: "email",
                  message: "อีเมลนี้ไม่ถูกรูปแบบ เช่น name@mail.com",
                },
                { required: true, message: "กรอกอีเมลใหม่" },
              ]}
            >
              <Input type="email" autoComplete="email" />
            </Form.Item>
            {currentPasswordItem}
            <button type="submit" className="btn" disabled={isSaving}>
              เปลี่ยนอีเมล
            </button>
          </Form>
        </section>
        <section className="panel">
          <h2 className="section-title">รหัสผ่าน</h2>
          <Form
            form={passwordForm}
            name="password"
            layout="vertical"
            requiredMark={false}
            onFinish={savePassword}
          >
            {currentPasswordItem}
            <Form.Item
              name="NewPassword"
              label="รหัสผ่านใหม่"
              rules={[{ required: true, message: "กรอกรหัสผ่านใหม่" }]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirm"
              label="ยืนยันรหัสผ่านใหม่"
              dependencies={["NewPassword"]}
              rules={[
                { required: true, message: "กรอกรหัสผ่านใหม่อีกครั้ง" },
                sameAs("NewPassword"),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <button type="submit" className="btn" disabled={isSaving}>
              เปลี่ยนรหัสผ่าน
            </button>
          </Form>
        </section>
      </div>
    </PageShell>
  );
}

export default Account;
