import { useState, useEffect } from "react";
import { Form, Input, InputNumber, Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import { useNavigate } from "react-router";
import PublishLayout from "../component/PublishLayout";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { useThumbnailUpload } from "../../hooks/useThumbnailUpload";
import { Cartoon } from "../../interfaces/models";
import { getCartoonById } from "../../services/https/cartoons";
import { createEpisode } from "../../services/https/episodes";
import { getSelectedCartoonId } from "../../utils/session";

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
    <PublishLayout title={cartoon ? `เพิ่มตอนของ ${cartoon.Title}` : "เพิ่มตอน"}>
      {contextHolder}
      <Form
        className="publish-form"
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
      >
        <div className="publish-form-pictures">
          <Form.Item
            name="thumbnail"
            label="ปกตอน"
            rules={[{ required: true, message: "เลือกรูปปกตอน" }]}
          >
            <Upload action={THUMBNAIL_UPLOAD_URL} {...thumbnail.uploadProps}>
              {thumbnail.uploadButton}
            </Upload>
          </Form.Item>
        </div>
        <div className="publish-form-fields">
          <Form.Item
            name="title"
            label="ชื่อตอน"
            rules={[
              { required: true, whitespace: true, message: "กรอกชื่อตอน" },
            ]}
          >
            <Input />
          </Form.Item>
          <div className="publish-form-row">
            <Form.Item
              name="epnumber"
              label="ตอนที่"
              rules={[{ required: true, message: "กรอกเลขตอน" }]}
            >
              <InputNumber min={0} max={1000} />
            </Form.Item>
            <Form.Item
              name="price"
              label="ราคา (เหรียญ)"
              rules={[{ required: true, message: "กรอกราคา" }]}
            >
              <InputNumber step={10} min={10} max={100} />
            </Form.Item>
          </div>
          <Form.Item
            name="pictures"
            label="หน้าการ์ตูน"
            rules={[{ required: true, message: "เลือกรูปอย่างน้อย 1 หน้า" }]}
          >
            <Upload action={PICTURES_UPLOAD_URL} listType="picture">
              <button type="button" className="btn btn--black">
                เลือกรูป
              </button>
            </Upload>
          </Form.Item>
          <button type="submit" className="btn">
            เผยแพร่ตอนนี้
          </button>
        </div>
      </Form>
    </PublishLayout>
  );
}

export default PublishEpisodes;
