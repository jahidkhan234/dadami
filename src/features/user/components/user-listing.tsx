import { getUsers } from '@/lib/actions/user.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { UserTable } from './user-tables';
import { columns, UserWithWallet } from './user-tables/columns';

type UserListingPageProps = {};

export default async function UserListingPage({}: UserListingPageProps) {
  const page = searchParamsCache.get('page') ?? 1;
  const search = searchParamsCache.get('username') || '';
  const isActiveParam = searchParamsCache.get('isActive');
  const limit = searchParamsCache.get('perPage') ?? 10;

  let isActive: boolean | undefined = undefined;
  if (isActiveParam === 'true') {
    isActive = true;
  } else if (isActiveParam === 'false') {
    isActive = false;
  }

  const filters = {
    page,
    limit,
    ...(search && { search }),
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
