import { useState, useEffect } from "react";
import { Input, Form } from "antd";
import { Link } from "react-router";
import "./comment.css";
import PageShell from "../../component/PageShell";
import { useCurrentMember } from "../../../hooks/useCurrentMember";
import { useStatusMessage } from "../../../hooks/useStatusMessage";
import { Comment, MemberSummary } from "../../../interfaces/models";
import { CommentPayload } from "../../../interfaces/payloads";
import {
  createComment,
  getCommentsByEpisode,
} from "../../../services/https/comments";
import { getMembers } from "../../../services/https/members";
import { getSelectedEpisodeId } from "../../../utils/session";

const { TextArea } = Input;

function CommentPage() {
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const member = useCurrentMember();
  const [comments, setComments] = useState<Comment[]>();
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
      showSuccess("คอมเมนต์ของคุณถูกเผยแพร่เรียบร้อยแล้ว");
      form.resetFields();
      setTimeout(() => window.location.reload(), 500);
    } else {
      showError("บันทึกข้อมูลไม่สำเร็จ");
    }
  };

  return (
    <PageShell
      hero={
        <>
          <Link to="/Home/cartoon/episodes" className="comment-back">
            กลับไปอ่านตอนนี้
          </Link>
          <h1 className="page-title">คอมเมนต์</h1>
        </>
      }
    >
      {contextHolder}
      <section className="panel">
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={onFinish}
        >
          <Form.Item
            name="Message"
            label="คิดยังไงกับตอนนี้"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "พิมพ์ข้อความก่อนโพสต์",
              },
            ]}
          >
            <TextArea rows={4} showCount maxLength={500} />
          </Form.Item>
          <button type="submit" className="btn">
            โพสต์คอมเมนต์
          </button>
        </Form>
      </section>
      {comments?.length === 0 && (
        <p className="comment-empty">
          ยังไม่มีคอมเมนต์ เริ่มคุยเป็นคนแรกได้เลย
        </p>
      )}
      <ul className="comments">
        {comments?.map((comment) => (
          <li key={comment.ID}>
            <h2>{getUsernameOf(comment.MemberID)}</h2>
            <p>{comment.Message}</p>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

export default CommentPage;
