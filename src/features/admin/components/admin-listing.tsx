import { getAdmins } from '@/lib/actions/admin.actions';
import { AdminTable } from './admin-tables';
import { AdminWithWallet, columns } from './admin-tables/columns';

type TransactionListingPage = {};

export default async function ({}: TransactionListingPage) {
  // const page = searchParams?.page ? parseInt(searchParams.page) : 1;
  // const search = searchParams?.username;
  // const role = searchParams?.role as any;
  // const isActive = searchParams?.isActive
  //   ? searchParams.isActive === 'true'
  //   : undefined;
  // const limit = searchParams?.perPage ? parseInt(searchParams.perPage) : 10;

  // const filters = {
  //   page,
  //   limit,
  //   ...(search && { search }),
  //   ...(role && { role }),
  //   ...(isActive !== undefined && { isActive })
  // };

  const { admins, total } = await getAdmins({ page: 1, limit: 10 });

  // Transform the data to match AdminWithWallet interface
  const transformedAdmins = admins.map((admin) => ({
    ...admin,
    createdAt: new Date(admin.createdAt),
    updatedAt: new Date(admin.updatedAt)
  })) as unknown as AdminWithWallet[];

  return (
    <AdminTable data={transformedAdmins} totalItems={total} columns={columns} />
  );
}
