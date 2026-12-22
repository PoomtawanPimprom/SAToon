import { useState, useEffect } from "react";
import { Layout, Input, Button, Divider, Card, Form, message } from "antd";
import "./comment.css";
import { useCurrentMember } from "../../../hooks/useCurrentMember";
import { Comment, MemberSummary } from "../../../interfaces/models";
import { CommentPayload } from "../../../interfaces/payloads";
import {
  createComment,
  getCommentsByEpisode,
} from "../../../services/https/comments";
import { getMembers } from "../../../services/https/members";
import { getSelectedEpisodeId } from "../../../utils/session";

const { Content } = Layout;
const { TextArea } = Input;

function CommentPage() {
  const [form] = Form.useForm();
  // Its context holder is not rendered, so messageApi toasts never appear;
  // only the static message.success below is visible.
  const [messageApi] = message.useMessage();
  const member = useCurrentMember();
  const [comments, setComments] = useState<Comment[]>([]);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const episodeId = getSelectedEpisodeId();

  useEffect(() => {
    if (!member?.ID) {
      return;
    }
    const loadComments = async () => {
      const result = await getCommentsByEpisode(episodeId);
      if (result) {
        setComments(result);
      }
    };
    const loadMembers = async () => {
      const result = await getMembers();
      if (result) {
        setMembers(result);
      }
    };
    loadComments();
    loadMembers();
  }, [member?.ID, episodeId]);

  const getUsernameOf = (memberId: number | null) =>
    members.find((user) => user.ID === memberId)?.Username;

  const onFinish = async (values: CommentPayload) => {
    const result = await createComment(member?.ID, episodeId, values);
    if (result.status) {
      messageApi.open({
        type: "success",
        content: "บันทึกข้อมูลสำเร็จ",
      });
      setTimeout(() => window.location.reload(), 500);
    } else {
      messageApi.open({
        type: "error",
        content: "บันทึกข้อมูลไม่สำเร็จ",
      });
    }
    message.success("คอมเมนต์ของคุณถูกเผยแพร่เรียบร้อยแล้ว");
    form.resetFields();
  };

  return (
    <Layout className="bg-color">
      <Content>
        <div>
          <div className="content-style">
            <Form form={form} onFinish={onFinish}>
              <Form.Item name="Message">
                <TextArea
                  className="textarea-style"
                  showCount
                  maxLength={500}
                  placeholder="Input allowed up to 500 characters"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  className="submit-style"
                  type="primary"
                  htmlType="submit"
                >
                  Post
                </Button>
              </Form.Item>
            </Form>
            <div>
              <div>
                <Divider orientation="left">
                  <p>Comment</p>
                </Divider>
              </div>
              <div>
                {comments.map((comment) => (
                  <div key={comment.ID}>
                    <Card className="card-color">
                      <h4 style={{ color: "#6844F8" }}>
                        {getUsernameOf(comment.MemberID)}
                      </h4>
                      <div>{comment.Message}</div>
                    </Card>
                    <Divider></Divider>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Content>
    </Layout>
  );
}

export default CommentPage;
