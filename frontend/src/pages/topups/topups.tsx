import { useCallback, useEffect, useState } from "react";
import { Table } from "antd";
import "./styles/topups.css";
import PageShell from "../component/PageShell";
import { useStatusMessage } from "../../hooks/useStatusMessage";
import { PendingTopUp } from "../../interfaces/models";
import {
  approveTopUp,
  getPendingTopUps,
  rejectTopUp,
} from "../../services/https/coins";

/** Where admins confirm which coin top-ups have been paid. */
function TopUps() {
  const [topUps, setTopUps] = useState<PendingTopUp[]>([]);
  const { contextHolder, showSuccess, showError } = useStatusMessage();

  const loadTopUps = useCallback(async () => {
    setTopUps((await getPendingTopUps()) || []);
  }, []);

  useEffect(() => {
    loadTopUps();
  }, [loadTopUps]);

  const settle = async (send: typeof approveTopUp, topUp: PendingTopUp) => {
    const result = await send(topUp.ID);
    if (result.status) {
      showSuccess("บันทึกสำเร็จ");
    } else {
      showError("บันทึกไม่สำเร็จ");
    }
    loadTopUps();
  };

  return (
    <PageShell
      hero={<h1 className="page-title">อนุมัติการเติมเหรียญ</h1>}
    >
      {contextHolder}
      <section className="panel">
        <Table
          rowKey="ID"
          dataSource={topUps}
          scroll={{ x: "max-content" }}
          locale={{ emptyText: "ไม่มีคำขอที่รออนุมัติ" }}
          columns={[
            { title: "ผู้ใช้", dataIndex: "Username" },
            {
              title: "เวลา",
              dataIndex: "Datetime",
              render: (datetime: string) =>
                new Date(datetime).toLocaleString("th-TH"),
            },
            { title: "ราคา (บาท)", dataIndex: "Price" },
            { title: "เหรียญ", dataIndex: "Coin" },
            {
              title: "",
              key: "actions",
              render: (_, topUp) => (
                <div className="topup-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => settle(approveTopUp, topUp)}
                  >
                    ได้รับเงินแล้ว
                  </button>
                  <button
                    type="button"
                    className="btn btn--text"
                    onClick={() => settle(rejectTopUp, topUp)}
                  >
                    ปฏิเสธ
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>
    </PageShell>
  );
}

export default TopUps;
