import { getDepositById } from '@/lib/actions/deposit.actions';
import { getUsers } from '@/lib/actions/user.actions';
import { User } from '@prisma/client';
import { notFound } from 'next/navigation';
import DepositForm from './deposit-form';

type TDepositViewPageProps = {
  depositId: string;
};

export default async function DepositViewPage({
  depositId
}: TDepositViewPageProps) {
  let deposit = null;
  let pageTitle = 'Create New Deposit';

  // Get users for the form
  const { users } = await getUsers({ limit: 1000 }); // Get all users for selection

  if (depositId !== 'new') {
    const result = await getDepositById(depositId);
    if (!result.success || !result.deposit) {
      notFound();
    }
    deposit = result.deposit;
    pageTitle = `Edit Deposit: ${deposit.id.slice(0, 8)}`;
  }

  return (
    <DepositForm pageTitle={pageTitle} users={users as unknown as User[]} />
  );
}
