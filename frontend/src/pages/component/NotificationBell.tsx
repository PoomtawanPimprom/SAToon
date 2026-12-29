import { useEffect, useState } from "react";
import { Popover } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router";
import "./styles/notifications.css";
import { Notification } from "../../interfaces/models";
import {
  getNotifications,
  markNotificationsSeen,
} from "../../services/https/notifications";
import { setSelectedCartoonId } from "../../utils/session";

/** Tells about new episodes of followed cartoons, only on this site. */
function NotificationBell({ memberId }: { memberId: number | undefined }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const newCount = notifications.filter(({ IsNew }) => IsNew).length;

  useEffect(() => {
    if (!memberId) {
      return;
    }
    getNotifications(memberId).then((result) =>
      setNotifications(result || []),
    );
  }, [memberId]);

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && newCount > 0) {
      markNotificationsSeen(memberId);
    }
    if (!open) {
      // While the list is open the new ones stay marked.
      setNotifications((all) => all.map((one) => ({ ...one, IsNew: false })));
    }
  };

  const openCartoon = (cartoonId: number) => {
    onOpenChange(false);
    setSelectedCartoonId(cartoonId);
    navigate("/Home/cartoon");
  };

  const list =
    notifications.length === 0 ? (
      <p className="notifications-empty">
        ยังไม่มีตอนใหม่ ติดตามเรื่องที่ชอบไว้ แล้วตอนใหม่จะแจ้งตรงนี้
      </p>
    ) : (
      <ul className="notifications">
        {notifications.map((one) => (
          <li key={one.EpisodeID}>
            <button type="button" onClick={() => openCartoon(one.CartoonID)}>
              <img className="cover" src={one.Thumbnail} alt="" />
              <span className="notification-text">
                <span className="notification-title">{one.CartoonTitle}</span>
                <span>
                  ตอนที่ {one.Epnumber} {one.Title}
                </span>
                <span className="notification-date">
                  {dayjs(one.CreatedAt).format("DD/MM/YYYY HH:mm")}
                </span>
              </span>
              {one.IsNew && <span className="notification-new">ใหม่</span>}
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <Popover
      open={isOpen}
      onOpenChange={onOpenChange}
      trigger="click"
      placement="bottomRight"
      content={list}
    >
      <button
        type="button"
        className="topmenu-round"
        aria-label={
          newCount > 0 ? `แจ้งเตือน มี ${newCount} ตอนใหม่` : "แจ้งเตือน"
        }
        aria-expanded={isOpen}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20.5h4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {newCount > 0 && <span className="notification-count">{newCount}</span>}
      </button>
    </Popover>
  );
}

export default NotificationBell;
