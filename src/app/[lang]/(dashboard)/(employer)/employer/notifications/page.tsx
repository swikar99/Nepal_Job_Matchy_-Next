import { Suspense } from "react";
import { NoticeList } from "@/features/jobseeker/components/notice-list";
import { Empty, Loading, PageTitle, Unavailable } from "@/features/jobseeker/components/ui";
import { loadNotifications } from "@/features/jobseeker/queries";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Notifications" });

async function Notifications() {
  const tr = await getT();
  const notices = await loadNotifications("employer");
  return (
    <>
      <PageTitle tone="sky" title={tr("Notifications")} />
      {!notices ? <Unavailable what={tr("Notifications")} /> : notices.length === 0 ? (
        <Empty title={tr("You're all caught up")} text={tr("We'll let you know about applications, messages and your jobs here.")} />
      ) : (
        <NoticeList notices={notices} />
      )}
    </>
  );
}

// The boundary belongs to the page, so moving between dashboard pages never waits.
export default function NotificationsPage() {
  return <Suspense fallback={<Loading />}><Notifications /></Suspense>;
}
