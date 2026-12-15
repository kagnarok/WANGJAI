import { EmptyState } from '@/components/ui/EmptyState';

export function AccessDenied({ title }: { title: string }) {
  return (
    <div className="card">
      <EmptyState icon="lock" title={title} text="ระบบปฏิเสธการเข้าถึงข้อมูลของเจ้าของบัญชี" />
    </div>
  );
}
