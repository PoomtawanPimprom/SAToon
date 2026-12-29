import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd/es/upload";
import type { UploadFile } from "antd/es/upload/interface";

/**
 * Props of a Form.Item around an antd `Upload`: its value is the list of files,
 * which stay in the browser until the form is sent.
 */
export const uploadItemProps = {
  valuePropName: "fileList",
  initialValue: [],
  getValueFromEvent: ({ fileList }: { fileList: UploadFile[] }) => fileList,
};

/**
 * State of an antd `Upload` that accepts a single image.
 * Spread `uploadProps` on the Upload and render `uploadButton` inside it;
 * the button disappears once an image has been chosen.
 */
export function useThumbnailUpload() {
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const uploadProps: UploadProps = {
    listType: "picture-card",
    accept: "image/*",
    maxCount: 1,
    beforeUpload: () => false,
    onChange: ({ fileList: newFileList }) => setFileList(newFileList),
  };

  const uploadButton =
    fileList.length >= 1 ? null : (
      <div className="upload-button">
        <PlusOutlined />
        <div>เลือกรูป</div>
      </div>
    );

  return { uploadProps, uploadButton };
}
