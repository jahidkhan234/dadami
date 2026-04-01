import { getUsers } from '@/lib/actions/user.actions';
import { UserTable } from './user-tables';
import { columns, UserWithWallet } from './user-tables/columns';

type UserListingPageProps = {
  searchParams?: {
    page?: string;
    username?: string;
    role?: string;
    isActive?: string;
    perPage?: string;
  };
};

export default async function UserListingPage({
  searchParams
}: UserListingPageProps) {
  const page = searchParams?.page ? parseInt(searchParams.page) : 1;
  const search = searchParams?.username;
  const role = searchParams?.role as any;
  const isActive = searchParams?.isActive
    ? searchParams.isActive === 'true'
    : undefined;
  const limit = searchParams?.perPage ? parseInt(searchParams.perPage) : 10;

  const filters = {
    page,
    limit,
    ...(search && { search }),
    ...(role && { role }),
    ...(isActive !== undefined && { isActive })
  };

  const { users, total } = await getUsers(filters);

  // Transform the data to match UserWithWallet interface
  const transformedUsers = users.map((user) => ({
    ...user,
    createdAt: new Date(user.createdAt),
    updatedAt: new Date(user.updatedAt)
  })) as unknown as UserWithWallet[];

  return (
    <UserTable data={transformedUsers} totalItems={total} columns={columns} />
  );
}
