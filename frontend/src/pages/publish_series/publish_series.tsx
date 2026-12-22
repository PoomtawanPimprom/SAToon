import { useState, useEffect } from "react";
import { Button, Form, Input, Layout, Select, Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import { useNavigate } from "react-router-dom";
import PublishLayout from "../component/PublishLayout";
import "./style/publish_series.css";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { useThumbnailUpload } from "../../hooks/useThumbnailUpload";
import { Category } from "../../interfaces/models";
import { createSeries, getCategories } from "../../services/https/cartoons";

const { TextArea } = Input;
const { Content, Sider } = Layout;

const UPLOAD_URL = "http://localhost:3000/Publish_Se";

interface SeriesFormValues {
  title?: string;
  summary?: string;
  catagories_id?: number;
  square_thumbnail: UploadChangeParam;
  horizontal_Thumbnail: UploadChangeParam;
}

function PublishSeries() {
  const navigate = useNavigate();
  const member = useCurrentMember();
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const squareThumbnail = useThumbnailUpload();
  const horizontalThumbnail = useThumbnailUpload();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const loadCategories = async () => {
      const result = await getCategories();
      if (result) {
        setCategories(result);
      }
    };
    loadCategories();
  }, []);

  const onFinish = async (values: SeriesFormValues) => {
    const result = await createSeries(member?.ID, values.catagories_id, {
      ...values,
      horizontal_Thumbnail: values.horizontal_Thumbnail.file.thumbUrl,
      square_thumbnail: values.square_thumbnail.file.thumbUrl,
    });
    if (result.status) {
      showSuccess("บันทึกข้อมูลสำเร็จ");
      setTimeout(() => navigate("/Publish"), 2000);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ");
      setTimeout(() => window.location.reload(), 800);
    }
  };

  return (
    <PublishLayout
      step={0}
      uploadTheme={{ actionsColor: "black", controlHeightLG: 90 }}
    >
      <Form onFinish={onFinish} layout="vertical">
        <Sider width={500} style={{ backgroundColor: "transparent" }}>
          <p className="text-Upload-Series">Upload Your Series</p>
          <Form.Item>
            <p className="text-Square">Square Thumbnail</p>
            <div className="bg_btn_square">
              <Form.Item name="square_thumbnail">
                <Upload action={UPLOAD_URL} {...squareThumbnail.uploadProps}>
                  {squareThumbnail.uploadButton}
                </Upload>
              </Form.Item>
            </div>
            <p className="text-Vertical">Horizontal Thumbnail</p>
            <div className="bg_btn_square">
              <Form.Item name="horizontal_Thumbnail">
                <Upload
                  action={UPLOAD_URL}
                  {...horizontalThumbnail.uploadProps}
                >
                  {horizontalThumbnail.uploadButton}
                </Upload>
              </Form.Item>
            </div>
          </Form.Item>
        </Sider>
        <Content style={{ width: "50vw" }} className="bg-from">
          <Form.Item
            style={{
              paddingLeft: "60px",
              width: "48vw",
              height: "60vh",
              marginTop: "30px",
            }}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
          >
            <Form.Item label="Title" name="title">
              <Input />
            </Form.Item>
            <Form.Item label="Genre" name="catagories_id">
              <Select
                showSearch
                placeholder="Select a Genre"
                optionFilterProp="children"
              >
                {categories.map((category) => (
                  <Select.Option key={category.ID} value={category.ID}>
                    {category.Type}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item label="Summary" wrapperCol={{ span: 20 }} name="summary">
              <TextArea rows={10} />
            </Form.Item>
          </Form.Item>
        </Content>
        {contextHolder}
        <Button
          type="primary"
          htmlType="submit"
          style={{
            marginLeft: "1200px",
            marginTop: "230px",
            borderRadius: "20px",
            width: "120px",
            height: "40px",
          }}
        >
          Create Series
        </Button>
      </Form>
    </PublishLayout>
  );
}

export default PublishSeries;
