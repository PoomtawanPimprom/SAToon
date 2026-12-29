import { Form, Input } from "antd";
import { Link, useLocation, useNavigate } from "react-router";

import AuthLayout from "../component/AuthLayout";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { RegisterPayload } from "../../interfaces/payloads";
import { createMember } from "../../services/https/members";

function Register() {
  const navigate = useNavigate();
  // Names the page to open after the login.
  const { search } = useLocation();
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const onFinish = async (values: RegisterPayload) => {
    const result = await createMember(values);
    if (result.status) {
      showSuccess("บันทึกข้อมูลสำเร็จ");
      setTimeout(() => navigate(`/${search}`), 2000);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ");
    }
  };

  return (
    <AuthLayout title="สมัครสมาชิก">
      {contextHolder}
      <Form
        form={form}
        name="register"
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
          name="Email"
          label="อีเมล"
          rules={[
            { type: "email", message: "อีเมลนี้ไม่ถูกรูปแบบ เช่น name@mail.com" },
            { required: true, message: "กรอกอีเมล" },
          ]}
        >
          <Input type="email" autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="Password"
          label="รหัสผ่าน"
          rules={[{ required: true, message: "กรอกรหัสผ่าน" }]}
        >
          <Input.Password name="password" autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="ยืนยันรหัสผ่าน"
          dependencies={["Password"]}
          rules={[
            { required: true, message: "กรอกรหัสผ่านอีกครั้ง" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("Password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("รหัสผ่านสองช่องไม่ตรงกัน"));
              },
            }),
          ]}
        >
          <Input.Password name="password" autoComplete="new-password" />
        </Form.Item>
        <button type="submit" className="btn">
          สมัครสมาชิก
        </button>
      </Form>
      <p className="auth-switch">
        มีบัญชีแล้ว <Link to={`/${search}`}>เข้าสู่ระบบ</Link>
      </p>
    </AuthLayout>
  );
}
export default Register;
