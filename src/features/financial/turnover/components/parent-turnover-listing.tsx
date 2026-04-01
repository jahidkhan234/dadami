import { getAllUsersWithTurnovers } from '@/lib/actions/turnover-admin.actions';
import { UserTurnoverView } from './user-turnover-view';

export default async function UserTurnoverListingPage() {
  const data = await getAllUsersWithTurnovers();

  return <UserTurnoverView data={data} />;
}
