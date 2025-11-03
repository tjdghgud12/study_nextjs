import { formatDate } from "@/lib/utils";
import { notFound } from "next/navigation";
import React from "react";
import api from "../../../lib/axios";
import NoticeDetailClient from "./NoticeDetailClient";

interface INoticeDetailPageProps {
  params: Promise<{ no: string }>;
}

interface INoticeDetail {
  no: number | null;
  title: string;
  content: string;
  createId: string;
  createDate: null | string;
}

const NoticeDetailPage = async ({ params }: INoticeDetailPageProps): Promise<React.ReactElement> => {
  const { no } = await params;
  const notice: INoticeDetail = {
    no: null,
    title: "",
    content: "",
    createId: "",
    createDate: null,
  };

  if (no !== "create") {
    try {
      const res = await api.get(`/notice/${no}`, {
        headers: {
          Referer: process.env.NEXT_PUBLIC_YEOYU_URL,
        },
      });
      notice.no = Number(res.data.no);
      notice.title = res.data.title;
      notice.content = res.data.content;
      notice.createId = res.data.createId;
      notice.createDate = formatDate(res.data.createDate, "-");
    } catch (err) {
      notFound();
    }
  }

  return (
    <div>
      <NoticeDetailClient notice={notice} />
    </div>
  );
};

export default NoticeDetailPage;
