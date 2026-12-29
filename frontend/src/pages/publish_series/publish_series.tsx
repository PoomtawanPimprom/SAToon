import { useState, useEffect } from "react";
import { Form, Input, Select, Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import { useNavigate } from "react-router";
import PublishLayout from "../component/PublishLayout";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { useThumbnailUpload } from "../../hooks/useThumbnailUpload";
import { Category } from "../../interfaces/models";
import { createSeries, getCategories } from "../../services/https/cartoons";

const { TextArea } = Input;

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
    <PublishLayout title="สร้างเรื่องใหม่">
      {contextHolder}
      <Form
        className="publish-form"
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
      >
        <div className="publish-form-pictures">
          <Form.Item
            name="square_thumbnail"
            label="ปกสี่เหลี่ยมจัตุรัส"
            rules={[{ required: true, message: "เลือกรูปปก" }]}
          >
            <Upload action={UPLOAD_URL} {...squareThumbnail.uploadProps}>
              {squareThumbnail.uploadButton}
            </Upload>
          </Form.Item>
          <Form.Item
            name="horizontal_Thumbnail"
            label="ปกแนวนอน"
            rules={[{ required: true, message: "เลือกรูปปกแนวนอน" }]}
          >
            <Upload action={UPLOAD_URL} {...horizontalThumbnail.uploadProps}>
              {horizontalThumbnail.uploadButton}
            </Upload>
          </Form.Item>
        </div>
        <div className="publish-form-fields">
          <Form.Item
            name="title"
            label="ชื่อเรื่อง"
            rules={[
              { required: true, whitespace: true, message: "กรอกชื่อเรื่อง" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="catagories_id"
            label="แนว"
            rules={[{ required: true, message: "เลือกแนวของเรื่อง" }]}
          >
            <Select
              showSearch
              placeholder="เลือกแนว"
              optionFilterProp="children"
            >
              {categories.map((category) => (
                <Select.Option key={category.ID} value={category.ID}>
                  {category.Type}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="summary" label="เรื่องย่อ">
            <TextArea rows={8} />
          </Form.Item>
          <button type="submit" className="btn">
            สร้างเรื่อง
          </button>
        </div>
      </Form>
    </PublishLayout>
  );
}

export default PublishSeries;
