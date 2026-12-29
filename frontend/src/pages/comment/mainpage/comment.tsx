import { useState, useEffect, useCallback } from "react";
import { Input, Form } from "antd";
import dayjs from "dayjs";
import { Link, useParams } from "react-router";
import "./comment.css";
import PageShell from "../../component/PageShell";
import { useCurrentMember } from "../../../hooks/useCurrentMember";
import { useStatusMessage } from "../../../hooks/useStatusMessage";
import { Comment, MemberSummary } from "../../../interfaces/models";
import { CommentPayload } from "../../../interfaces/payloads";
import {
  createComment,
  deleteComment,
  getCommentsByEpisode,
} from "../../../services/https/comments";
import { getMembers } from "../../../services/https/members";
import { confirmDialog } from "../../../utils/dialogs";
import { errorText } from "../../../utils/errorText";
import { episodePath } from "../../../utils/paths";

const { TextArea } = Input;

function CommentPage() {
  const [form] = Form.useForm();
  const { contextHolder, showSuccess, showError } = useStatusMessage();
  const member = useCurrentMember();
  const [comments, setComments] = useState<Comment[]>();
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const { cartoonId, episodeId } = useParams();

  const loadComments = useCallback(async () => {
    const result = await getCommentsByEpisode(episodeId);
    if (result) {
      setComments(result);
    }
  }, [episodeId]);

  useEffect(() => {
    if (!member?.ID) {
      return;
    }
    const loadMembers = async () => {
      const result = await getMembers();
      if (result) {
        setMembers(result);
      }
    };
    loadComments();
    loadMembers();
  }, [member?.ID, loadComments]);

  const getUsernameOf = (memberId: number | null) =>
    members.find((user) => user.ID === memberId)?.Username;

  const onFinish = async (values: CommentPayload) => {
    const result = await createComment(member?.ID, episodeId, values);
    if (result.status) {
      showSuccess("คอมเมนต์ของคุณถูกเผยแพร่เรียบร้อยแล้ว");
      form.resetFields();
      loadComments();
    } else {
      showError(errorText(result.message, "โพสต์ไม่สำเร็จ ลองใหม่อีกครั้ง"));
    }
  };

  const remove = async (comment: Comment) => {
    const confirmed = await confirmDialog(
      "ลบคอมเมนต์นี้?",
      "กู้คืนไม่ได้",
      "ลบคอมเมนต์",
    );
    if (!confirmed) {
      return;
    }
    const result = await deleteComment(comment.ID);
    if (result.status) {
      loadComments();
    } else {
      showError(errorText(result.message, "ลบไม่สำเร็จ ลองใหม่อีกครั้ง"));
    }
  };

  return (
    <PageShell
      hero={
        <>
          <Link
            to={episodePath(Number(cartoonId), Number(episodeId))}
            className="comment-back"
          >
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
            <div className="comment-head">
              <h2>{getUsernameOf(comment.MemberID)}</h2>
              <time dateTime={comment.Datetime}>
                {dayjs(comment.Datetime).format("DD/MM/YYYY HH:mm")}
              </time>
              {(member?.IsAdmin || member?.ID === comment.MemberID) && (
                <button
                  type="button"
                  className="btn btn--text"
                  onClick={() => remove(comment)}
                >
                  ลบ
                </button>
              )}
            </div>
            <p>{comment.Message}</p>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

export default CommentPage;
