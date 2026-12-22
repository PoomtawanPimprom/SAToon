import "./styles/login.css";
import { ConfigProvider, Button, Form, Input } from "antd";
import { useNavigate } from "react-router";

import { authTheme } from "../../constants/theme";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { LoginPayload } from "../../interfaces/payloads";
import { login } from "../../services/https/members";
import { startSession } from "../../utils/session";

function Login() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const onFinish = async (values: LoginPayload) => {
    const result = await login(values);
    if (result.status) {
      startSession(values.Username, result.message.Token);
      showSuccess("เข้าสู่ระบบสำเร็จ");
      setTimeout(() => navigate("/Home"), 2000);
    } else {
      showError(
        result.message?.startsWith("too many attempts")
          ? "ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่"
          : "ข้อมูลไม่ถูกต้อง",
      );
    }
  };

  return (
    <ConfigProvider theme={authTheme}>
      <div id="grad2">
        <div className="page">
          <div className="box-login">
            <div className="group">
              <img
                className="satoon-img-login"
                src={require("./pictures/logo.png")}
              />
              <div className="text-login">Login</div>
              <Form
                id="login"
                form={form}
                name="login"
                onFinish={onFinish}
                autoComplete="off"
                style={{ maxWidth: 500 }}
              >
                <Form.Item
                  name="Username"
                  rules={[
                    {
                      required: true,
                      message: "Please input your Username!",
                      whitespace: true,
                    },
                  ]}
                >
                  <Input className="type-1-register1" placeholder="USER NAME" />
                </Form.Item>
                <Form.Item
                  name="Password"
                  rules={[
                    {
                      required: true,
                      message: "Please input your password!",
                    },
                  ]}
                  hasFeedback
                >
                  <Input.Password
                    className="type-1-register"
                    placeholder="PASSWORD"
                  />
                </Form.Item>
                <div className="button-login">
                  <Button
                    className="button-login-1"
                    type="primary"
                    shape="round"
                    onClick={() => navigate("/Register")}
                  >
                    Sign Up
                  </Button>
                  {contextHolder}
                  <Button
                    className="button-login-1"
                    type="primary"
                    htmlType="submit"
                    shape="round"
                    style={{ backgroundColor: "#5ECC8A" }}
                  >
                    Login
                  </Button>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}
export default Login;
