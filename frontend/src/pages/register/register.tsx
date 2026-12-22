import "./styles/register.css";
import { ConfigProvider, Button, Form, Input } from "antd";
import { useNavigate } from "react-router-dom";

import { authTheme } from "../../constants/theme";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { RegisterPayload } from "../../interfaces/payloads";
import { createMember } from "../../services/https/members";

function Register() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const onFinish = async (values: RegisterPayload) => {
    const result = await createMember(values);
    if (result.status) {
      showSuccess("บันทึกข้อมูลสำเร็จ");
      setTimeout(() => navigate("/"), 2000);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ");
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
              <div className="text-register">Register</div>
              <Form
                id="register"
                form={form}
                name="register"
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
                  <Input className="type-1-register1" placeholder="USERNAME" />
                </Form.Item>
                <Form.Item
                  name="Email"
                  rules={[
                    {
                      type: "email",
                      message: "The input is not valid E-mail!",
                    },
                    {
                      required: true,
                      message: "Please input your E-mail!",
                    },
                  ]}
                >
                  <Input className="type-1-register1" placeholder="EMAIL" />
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
                <Form.Item
                  name="confirm"
                  dependencies={["Password"]}
                  hasFeedback
                  rules={[
                    {
                      required: true,
                      message: "Please confirm your Password!",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("Password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error(
                            "The new password that you entered do not match!",
                          ),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    className="type-1-register"
                    placeholder="CONFIRM PASSWORD"
                  />
                </Form.Item>
                <div className="button-login">
                  <Button
                    className="button-login-1"
                    type="primary"
                    shape="round"
                    onClick={() => navigate("/")}
                  >
                    Login
                  </Button>
                  {contextHolder}
                  <Button
                    className="button-login-1"
                    type="primary"
                    htmlType="submit"
                    shape="round"
                    style={{ backgroundColor: "#5ECC8A" }}
                  >
                    Register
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
export default Register;
