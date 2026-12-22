import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd/es/upload";
import type { UploadFile } from "antd/es/upload/interface";
import { readFileAsDataUrl } from "../utils/readFileAsDataUrl";

const attachPreview = async (file: UploadFile) => {
  if (!file.url && !file.preview) {
    file.preview = await readFileAsDataUrl(file.originFileObj as Blob);
  }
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
    fileList,
    onPreview: attachPreview,
    onChange: ({ fileList: newFileList }) => setFileList(newFileList),
  };

  const uploadButton =
    fileList.length >= 1 ? null : (
      <div>
        <PlusOutlined className="text-btn-upload-square" />
        <div className="text-btn-upload-square" style={{ marginTop: 10 }}>
          select an image to upload
        </div>
      </div>
    );

  return { uploadProps, uploadButton };
}
