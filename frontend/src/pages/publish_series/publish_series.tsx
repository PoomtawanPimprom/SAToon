import { useState, useEffect } from "react";
import { Form, Input, Select } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import { useNavigate, useSearchParams } from "react-router";
import EpisodeManager from "./component/EpisodeManager";
import ImageUpload, {
  toUploadFile,
  uploadItemProps,
} from "../component/ImageUpload";
import PublishLayout from "../component/PublishLayout";
import "../publish/styles/publish.css";
import { useCurrentMember } from "../../hooks/useCurrentMember";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { Category } from "../../interfaces/models";
import {
  createSeries,
  deleteSeries,
  getCartoonById,
  getCategories,
  updateSeries,
} from "../../services/https/cartoons";
import { confirmDialog } from "../../utils/dialogs";
import { errorText } from "../../utils/errorText";
import { toStoredImage } from "../../utils/toStoredImage";

const { TextArea } = Input;

/** Widths in pixels at which the covers are stored. */
const SQUARE_WIDTH = 600;
const HORIZONTAL_WIDTH = 1200;

interface SeriesFormValues {
  title: string;
  summary?: string;
  categoriesID: number;
  square_thumbnail: UploadFile[];
  horizontal_Thumbnail: UploadFile[];
}

/** Creates a series, or changes the one in "?edit=". */
function PublishSeries() {
  const navigate = useNavigate();
  const editedId = Number(useSearchParams()[0].get("edit"));
  const member = useCurrentMember();
  const [form] = Form.useForm<SeriesFormValues>();
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      const result = await getCategories();
      if (result) {
        setCategories(result);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (!editedId) {
      form.resetFields();
      return;
    }
    const loadCartoon = async () => {
      const cartoon = await getCartoonById(editedId);
      if (!cartoon) {
        navigate("/Publish");
        return;
      }
      form.setFieldsValue({
        title: cartoon.Title,
        summary: cartoon.Summary,
        categoriesID: cartoon.CategoriesID ?? undefined,
        square_thumbnail: [toUploadFile(cartoon.Square_Thumbnail, "ปก")],
        horizontal_Thumbnail: [
          toUploadFile(cartoon.Horizontal_Thumbnail, "ปกแนวนอน"),
        ],
      });
    };
    loadCartoon();
  }, [editedId, form, navigate]);

  const save = async (values: SeriesFormValues) => {
    const series = {
      ...values,
      square_thumbnail: await toStoredImage(
        values.square_thumbnail[0],
        SQUARE_WIDTH,
      ),
      horizontal_Thumbnail: await toStoredImage(
        values.horizontal_Thumbnail[0],
        HORIZONTAL_WIDTH,
      ),
    };
    return editedId
      ? updateSeries(editedId, series)
      : createSeries(member?.ID, series);
  };

  const onFinish = async (values: SeriesFormValues) => {
    setIsSaving(true);
    try {
      const result = await save(values);
      if (result.status) {
        showSuccess("บันทึกแล้ว");
        // A new series goes on with its episodes.
        navigate(`/Publish_Series?edit=${result.message.ID}`);
      } else {
        showError(errorText(result.message, "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง"));
      }
    } catch {
      showError("เปิดรูปไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    const confirmed = await confirmDialog(
      "ลบเรื่องนี้?",
      "ทุกตอนและคอมเมนต์ของเรื่องนี้จะหายไป กู้คืนไม่ได้",
      "ลบเรื่องนี้",
    );
    if (!confirmed) {
      return;
    }
    const result = await deleteSeries(editedId);
    if (result.status) {
      navigate("/Publish");
    } else {
      showError(errorText(result.message, "ลบไม่สำเร็จ ลองใหม่อีกครั้ง"));
    }
  };

  return (
    <PublishLayout
      title={editedId ? "แก้ไขเรื่อง" : "สร้างเรื่องใหม่"}
      after={
        editedId > 0 && (
          <EpisodeManager
            cartoonId={editedId}
            showSuccess={showSuccess}
            showError={showError}
          />
        )
      }
    >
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
            name="square_thumbnail"
            label="ปกสี่เหลี่ยมจัตุรัส"
            rules={[{ required: true, type: "array", message: "เลือกรูปปก" }]}
          >
            <ImageUpload />
          </Form.Item>
          <Form.Item
            {...uploadItemProps}
            name="horizontal_Thumbnail"
            label="ปกแนวนอน"
            rules={[
              { required: true, type: "array", message: "เลือกรูปปกแนวนอน" },
            ]}
          >
            <ImageUpload />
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
            name="categoriesID"
            label="แนว"
            rules={[{ required: true, message: "เลือกแนวของเรื่อง" }]}
          >
            <Select
              showSearch
              placeholder="เลือกแนว"
              optionFilterProp="label"
              options={categories.map(({ ID, Type }) => ({
                value: ID,
                label: Type,
              }))}
            />
          </Form.Item>
          <Form.Item name="summary" label="เรื่องย่อ">
            <TextArea rows={8} />
          </Form.Item>
          <div className="publish-form-row">
            <button type="submit" className="btn" disabled={isSaving}>
              {isSaving
                ? "กำลังบันทึก"
                : editedId
                  ? "บันทึกการแก้ไข"
                  : "สร้างเรื่อง"}
            </button>
            {editedId > 0 && (
              <button type="button" className="btn btn--text" onClick={remove}>
                ลบเรื่องนี้
              </button>
            )}
          </div>
        </div>
      </Form>
    </PublishLayout>
  );
}

export default PublishSeries;
