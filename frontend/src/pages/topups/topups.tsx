import { useCallback, useEffect, useState } from "react";
import { Button, Layout, Space, Table } from "antd";
import PageHeader from "../component/PageHeader";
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
    <Layout>
      <PageHeader />
      {contextHolder}
      <Layout.Content style={{ padding: 24 }}>
        <Table
          rowKey="ID"
          dataSource={topUps}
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
                <Space>
                  <Button
                    type="primary"
                    onClick={() => settle(approveTopUp, topUp)}
                  >
                    ได้รับเงินแล้ว
                  </Button>
                  <Button danger onClick={() => settle(rejectTopUp, topUp)}>
                    ปฏิเสธ
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Layout.Content>
    </Layout>
  );
}

export default TopUps;
