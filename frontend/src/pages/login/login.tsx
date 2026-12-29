import { Form, Input } from "antd";
import { Link, useLocation, useNavigate } from "react-router";

import AuthLayout from "../component/AuthLayout";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { LoginPayload } from "../../interfaces/payloads";
import { login } from "../../services/https/members";
import { pageAfterLogin } from "../../utils/paths";
import { startSession } from "../../utils/session";

function Login() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const onFinish = async (values: LoginPayload) => {
    const result = await login(values);
    if (result.status) {
      startSession(values.Username, result.message.Token);
      showSuccess("เข้าสู่ระบบสำเร็จ");
      setTimeout(() => navigate(pageAfterLogin(search)), 2000);
    } else {
      showError(
        result.message?.startsWith("too many attempts")
          ? "ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่"
          : "ข้อมูลไม่ถูกต้อง",
      );
    }
  };

  return (
    <AuthLayout title="เข้าสู่ระบบ">
      {contextHolder}
      <Form
        form={form}
        name="login"
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
      >
        <Form.Item
          name="Username"
          label="ชื่อผู้ใช้"
          rules={[
            { required: true, whitespace: true, message: "กรอกชื่อผู้ใช้" },
          ]}
        >
          <Input autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="Password"
          label="รหัสผ่าน"
          rules={[{ required: true, message: "กรอกรหัสผ่าน" }]}
        >
          <Input.Password name="password" autoComplete="current-password" />
        </Form.Item>
        <button type="submit" className="btn">
          เข้าสู่ระบบ
        </button>
      </Form>
      <p className="auth-switch">
        ยังไม่มีบัญชี <Link to={`/Register${search}`}>สมัครสมาชิก</Link>
      </p>
      <p className="auth-switch">
        <Link to="/Home">ดูการ์ตูนก่อน</Link>
      </p>
    </AuthLayout>
  );
}
export default Login;
