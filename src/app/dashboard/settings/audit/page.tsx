import { AuditLogViewer } from './_components/audit-log-viewer';
import { AuditStatistics } from './_components/audit-statistics';

const AuditPage = () => {
  return (
    <div className='w-full space-y-6'>
      {/* Statistics Overview */}
      <AuditStatistics />
      {/* Audit Logs Viewer */}
      <AuditLogViewer />
    </div>
  );
};

export default AuditPage;
