export const ACCOUNT_TYPE_OPTIONS = [
  { value: 'BKASH', label: 'bKash', icon: '💳' },
  { value: 'NAGAD', label: 'Nagad', icon: '📱' },
  { value: 'ROCKET', label: 'Rocket', icon: '🚀' },
  { value: 'UPAY', label: 'Upay', icon: '💰' },
  { value: 'BANK', label: 'Bank Account', icon: '🏦' }
] as const;

export const MOBILE_BANKING_TYPE_OPTIONS = [
  { value: 'AGENT', label: 'Agent Account' },
  { value: 'MERCHANT', label: 'Merchant Account' },
  { value: 'PERSONAL', label: 'Personal Account' }
] as const;

export const getAccountTypeIcon = (type: string) => {
  const option = ACCOUNT_TYPE_OPTIONS.find((opt) => opt.value === type);
  return option?.icon || '💳';
};

export const getAccountTypeLabel = (type: string) => {
  const option = ACCOUNT_TYPE_OPTIONS.find((opt) => opt.value === type);
  return option?.label || type;
};
