import { PlusOutlined } from "@ant-design/icons";
import { Upload } from "antd";
import type { UploadFile, UploadProps } from "antd/es/upload/interface";

/**
 * Props of a Form.Item around an antd `Upload`: its value is the list of files,
 * which stay in the browser until the form is sent.
 */
export const uploadItemProps = {
  valuePropName: "fileList",
  initialValue: [],
  getValueFromEvent: ({ fileList }: { fileList: UploadFile[] }) => fileList,
};

/** A stored picture as a file that was chosen before. */
export const toUploadFile = (dataUrl: string, name: string): UploadFile => ({
  uid: name,
  name,
  status: "done",
  url: dataUrl,
});

/** Field for one image. The button disappears once there is an image. */
function ImageUpload({ fileList = [], ...props }: UploadProps) {
  return (
    <Upload
      {...props}
      accept="image/*"
      listType="picture-card"
      maxCount={1}
      beforeUpload={() => false}
      fileList={fileList}
      showUploadList={{ showPreviewIcon: false }}
    >
      {fileList.length === 0 && (
        <div className="upload-button">
          <PlusOutlined />
          <div>เลือกรูป</div>
        </div>
      )}
    </Upload>
  );
}

export default ImageUpload;
