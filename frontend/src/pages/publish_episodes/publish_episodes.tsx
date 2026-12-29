import { useState, useEffect } from "react";
import { Form, Input, InputNumber, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import { useNavigate, useSearchParams } from "react-router";
import ImageUpload, {
  toUploadFile,
  uploadItemProps,
} from "../component/ImageUpload";
import PublishLayout from "../component/PublishLayout";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { Cartoon } from "../../interfaces/models";
import { getCartoonById } from "../../services/https/cartoons";
import {
  createEpisode,
  getEpisodeById,
  getEpisodesByCartoon,
  updateEpisode,
} from "../../services/https/episodes";
import { errorText } from "../../utils/errorText";
import { splitPictures } from "../../utils/splitPictures";
import { toStoredImage } from "../../utils/toStoredImage";

/** Widths in pixels at which the pictures are stored. */
const THUMBNAIL_WIDTH = 400;
const PAGE_WIDTH = 1000;

interface EpisodeFormValues {
  title: string;
  epnumber: number;
  price: number;
  thumbnail: UploadFile[];
  pictures: UploadFile[];
}

/** Adds an episode to the cartoon in "?cartoon=", or changes the one in "?edit=". */
function PublishEpisodes() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editedId = Number(params.get("edit"));
  const newEpisodeOf = params.get("cartoon");
  const [form] = Form.useForm<EpisodeFormValues>();
  const { contextHolder, showError } = useStatusMessage();
  const [cartoon, setCartoon] = useState<Cartoon>();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadCartoon = async (cartoonId: number | string | null) => {
      const result = await getCartoonById(cartoonId);
      if (result) {
        setCartoon(result);
      } else {
        navigate("/Publish");
      }
    };
    const loadEpisode = async () => {
      const episode = ((await getEpisodeById(editedId)) || [])[0];
      if (!episode) {
        navigate("/Publish");
        return;
      }
      loadCartoon(episode.CartoonID);
      form.setFieldsValue({
        title: episode.Title,
        epnumber: episode.Epnumber,
        price: episode.Price,
        thumbnail: [toUploadFile(episode.Thumbnail, "ปกตอน")],
        pictures: splitPictures(episode.Pictures).map((picture, index) =>
          toUploadFile(picture, `หน้า ${index + 1}`),
        ),
      });
    };
    const suggestNumber = async () => {
      const episodes = await getEpisodesByCartoon(newEpisodeOf);
      const last = (episodes || []).slice(-1)[0];
      form.setFieldsValue({ epnumber: last ? last.Epnumber + 1 : 1 });
    };

    if (editedId) {
      loadEpisode();
    } else {
      loadCartoon(newEpisodeOf);
      suggestNumber();
    }
  }, [editedId, newEpisodeOf, form, navigate]);

  const save = async (values: EpisodeFormValues) => {
    const pages = await Promise.all(
      values.pictures.map((file) => toStoredImage(file, PAGE_WIDTH)),
    );
    const episode = {
      ...values,
      pictures: pages.join(","),
      thumbnail: await toStoredImage(values.thumbnail[0], THUMBNAIL_WIDTH),
    };
    return editedId
      ? updateEpisode(editedId, episode)
      : createEpisode(cartoon?.ID, episode);
  };

  const onFinish = async (values: EpisodeFormValues) => {
    setIsSaving(true);
    try {
      const result = await save(values);
      if (result.status) {
        // The episode shows up in the list there.
        navigate(`/Publish_Series?edit=${cartoon?.ID}`);
        return;
      }
      showError(errorText(result.message, "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง"));
    } catch {
      showError("เปิดรูปไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
    }
    setIsSaving(false);
  };

  const action = editedId ? "แก้ไขตอน" : "เพิ่มตอน";

  return (
    <PublishLayout title={cartoon ? `${action}ของ ${cartoon.Title}` : action}>
      {contextHolder}
      <Form
        form={form}
        className="publish-form"
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
      >
        <div className="publish-form-pictures">
          <Form.Item
            {...uploadItemProps}
            name="thumbnail"
            label="ปกตอน"
            rules={[{ required: true, type: "array", message: "เลือกรูปปกตอน" }]}
          >
            <ImageUpload />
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
              <InputNumber min={0} max={1000} precision={0} />
            </Form.Item>
            <Form.Item
              name="price"
              label="ราคา (เหรียญ)"
              extra="ใส่ 0 ถ้าให้อ่านฟรี คุณได้ 70% ของราคา"
              rules={[{ required: true, message: "กรอกราคา" }]}
            >
              <InputNumber step={10} min={0} max={100} precision={0} />
            </Form.Item>
          </div>
          <Form.Item
            {...uploadItemProps}
            name="pictures"
            label="หน้าการ์ตูน"
            extra="คนอ่านจะเห็นหน้าเรียงตามลำดับในรายการนี้"
            rules={[
              {
                required: true,
                type: "array",
                message: "เลือกรูปอย่างน้อย 1 หน้า",
              },
            ]}
          >
            <Upload
              accept="image/*"
              multiple
              beforeUpload={() => false}
              listType="picture"
            >
              <button type="button" className="btn btn--black">
                เลือกรูป
              </button>
            </Upload>
          </Form.Item>
          <button type="submit" className="btn" disabled={isSaving}>
            {isSaving
              ? "กำลังบันทึก"
              : editedId
                ? "บันทึกการแก้ไข"
                : "เผยแพร่ตอนนี้"}
          </button>
        </div>
      </Form>
    </PublishLayout>
  );
}

export default PublishEpisodes;
