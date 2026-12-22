import { useState, useEffect } from "react";
import { Button, Form, Input, InputNumber, Layout, Space, Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import { useNavigate } from "react-router-dom";
import PublishLayout from "../component/PublishLayout";
import "./style/publish_episodes.css";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { useThumbnailUpload } from "../../hooks/useThumbnailUpload";
import { Cartoon } from "../../interfaces/models";
import { getCartoonById } from "../../services/https/cartoons";
import { createEpisode } from "../../services/https/episodes";
import { getSelectedCartoonId } from "../../utils/session";

const { Content, Sider } = Layout;

const THUMBNAIL_UPLOAD_URL = "http://localhost:3000/Publish_Ep";
const PICTURES_UPLOAD_URL =
  "https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188";

interface EpisodeFormValues {
  title?: string;
  epnumber?: number;
  price?: number;
  thumbnail: UploadChangeParam;
  pictures: UploadChangeParam;
}

function PublishEpisodes() {
  const navigate = useNavigate();
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const thumbnail = useThumbnailUpload();
  const [cartoon, setCartoon] = useState<Cartoon>();

  useEffect(() => {
    const loadCartoon = async () => {
      const result = await getCartoonById(getSelectedCartoonId());
      if (result) {
        setCartoon(result);
      }
    };
    loadCartoon();
  }, []);

  const onFinish = async (values: EpisodeFormValues) => {
    const result = await createEpisode(cartoon?.ID, {
      ...values,
      pictures: values.pictures.fileList.map((file) => file.thumbUrl).join(","),
      thumbnail: values.thumbnail.file.thumbUrl,
    });
    if (result.status) {
      showSuccess("บันทึกข้อมูลสำเร็จ");
      setTimeout(() => navigate("/Home"), 2000);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ");
      setTimeout(() => window.location.reload(), 800);
    }
  };

  return (
    <PublishLayout
      step={1}
      uploadTheme={{ actionsColor: "white", controlHeightLG: 70 }}
    >
      <Form layout="vertical" onFinish={onFinish}>
        <Sider width={500} style={{ backgroundColor: "transparent" }}>
          <p className="text-Upload-Series">Upload Your Episode</p>
          <Form.Item>
            <p className="text-Square">Thumbnail</p>
            <div className="bg_btn_thumbnail">
              <Form.Item name="thumbnail">
                <Upload
                  className="btn_upload_square"
                  action={THUMBNAIL_UPLOAD_URL}
                  {...thumbnail.uploadProps}
                >
                  {thumbnail.uploadButton}
                </Upload>
              </Form.Item>
            </div>
          </Form.Item>
        </Sider>

        <Content
          style={{ width: "50vw", marginTop: "-20px" }}
          className="bg-from"
        >
          <Form.Item
            style={{
              paddingLeft: "60px",
              marginTop: "0px",
              backgroundColor: "transparent",
              borderColor: "transparent",
              fontSize: "40px",
              color: "white",
            }}
          >
            <Form layout="horizontal">
              <Space>
                <p
                  style={{
                    paddingLeft: "0px",
                    position: "relative",
                    left: "-30px",
                    color: "white",
                    fontSize: "24px",
                  }}
                >
                  Title : {cartoon?.Title}{" "}
                </p>
              </Space>
            </Form>

            <Space>
              <Form.Item label="Episode Name" name="epnumber">
                <InputNumber
                  min={0}
                  max={1000}
                  style={{
                    width: "50px",
                    height: "32px",
                    marginRight: "8px",
                    color: "black",
                  }}
                />
              </Form.Item>
              <Form.Item
                style={{ paddingTop: "45px", marginLeft: "-100px" }}
                name="title"
              >
                <Input
                  style={{
                    width: "500px",
                    height: "32px",
                    marginRight: "8px",
                    color: "black",
                  }}
                  name="title"
                />
              </Form.Item>
              <Form.Item label="Price" name="price">
                <InputNumber
                  step={10}
                  min={10}
                  max={100}
                  style={{
                    width: "70px",
                    height: "32px",
                    marginRight: "8px",
                    color: "black",
                  }}
                />
              </Form.Item>
            </Space>

            <p style={{ fontSize: "24px" }}>Upload file</p>
            <Form.Item name="pictures">
              <Upload action={PICTURES_UPLOAD_URL} listType="picture">
                <Button>Upload</Button>
              </Upload>
            </Form.Item>
          </Form.Item>
        </Content>
        {contextHolder}
        <Button
          type="primary"
          htmlType="submit"
          style={{
            marginLeft: "1240px",
            marginTop: "570px",
            borderRadius: "20px",
            width: "120px",
            height: "40px",
          }}
        >
          Create Episode
        </Button>
      </Form>
    </PublishLayout>
  );
}

export default PublishEpisodes;
