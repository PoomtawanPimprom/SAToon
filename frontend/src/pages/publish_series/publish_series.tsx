import { useState, useEffect } from "react";
import { Form, Input, Select, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import { useNavigate } from "react-router";
import PublishLayout from "../component/PublishLayout";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import {
  uploadItemProps,
  useThumbnailUpload,
} from "../../hooks/useThumbnailUpload";
import { Category } from "../../interfaces/models";
import { createSeries, getCategories } from "../../services/https/cartoons";
import { toStoredImage } from "../../utils/toStoredImage";

const { TextArea } = Input;

/** Widths in pixels at which the covers are stored. */
const SQUARE_WIDTH = 600;
const HORIZONTAL_WIDTH = 1200;

interface SeriesFormValues {
  title?: string;
  summary?: string;
  catagories_id?: number;
  square_thumbnail: UploadFile[];
  horizontal_Thumbnail: UploadFile[];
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
      horizontal_Thumbnail: await toStoredImage(
        values.horizontal_Thumbnail[0],
        HORIZONTAL_WIDTH,
      ),
      square_thumbnail: await toStoredImage(
        values.square_thumbnail[0],
        SQUARE_WIDTH,
      ),
    });
    if (result.status) {
      showSuccess("บันทึกข้อมูลสำเร็จ");
      setTimeout(() => navigate("/Publish"), 2000);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ ลองเปลี่ยนชื่อ เพราะชื่อที่มีอยู่แล้วใช้ซ้ำไม่ได้");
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
            {...uploadItemProps}
            name="square_thumbnail"
            label="ปกสี่เหลี่ยมจัตุรัส"
            rules={[{ required: true, message: "เลือกรูปปก" }]}
          >
            <Upload {...squareThumbnail.uploadProps}>
              {squareThumbnail.uploadButton}
            </Upload>
          </Form.Item>
          <Form.Item
            {...uploadItemProps}
            name="horizontal_Thumbnail"
            label="ปกแนวนอน"
            rules={[{ required: true, message: "เลือกรูปปกแนวนอน" }]}
          >
            <Upload {...horizontalThumbnail.uploadProps}>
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
