import { getAdminById } from '@/lib/actions/admin.actions';
import { User } from '@prisma/client';
import { notFound } from 'next/navigation';
import AdminForm from './admin-form';

type TAdminViewPageProps = {
  adminId: string;
};

export default async function AdminViewPage({ adminId }: TAdminViewPageProps) {
  let admin = null;
  let pageTitle = 'Create New Admin';

  if (adminId !== 'new') {
    const result = await getAdminById(adminId);
    if (!result.success || !result.admin) {
      notFound();
    }
    admin = result.admin;
    pageTitle = `Edit Admin: ${admin.name}`;
  }

  return (
    <AdminForm
      initialData={admin as unknown as User}
      pageTitle={pageTitle}
      isEdit={adminId !== 'new'}
    />
  );
}
