import { UserRole } from '@prisma/client';

export const hasRole = (user: { role: string }, roles: string[]) =>
  roles.includes(user.role);

export const isUser = (user: { role: string }) =>
  hasRole(user, [UserRole.USER]);

export const isAgent = (user: { role: string }) =>
  hasRole(user, [UserRole.AGENT, UserRole.ADMIN, UserRole.SUPER_ADMIN]);

export const isAdmin = (user: { role: string }) =>
  hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN]);

export const isSuperAdmin = (user: { role: string }) =>
  hasRole(user, [UserRole.SUPER_ADMIN]);

export const isMarketer = (user: { role: string }) =>
  hasRole(user, [UserRole.MARKETER, UserRole.ADMIN, UserRole.SUPER_ADMIN]);

export const isAccountant = (user: { role: string }) =>
  hasRole(user, [UserRole.ACCOUNTANT, UserRole.ADMIN, UserRole.SUPER_ADMIN]);

// Helper function to get all roles for a user
export const getUserRoles = (user: { role: string }) => {
  const roles = [];

  if (isUser(user)) roles.push(UserRole.USER);
  if (isAgent(user)) roles.push(UserRole.AGENT);
  if (isAdmin(user)) roles.push(UserRole.ADMIN);
  if (isSuperAdmin(user)) roles.push(UserRole.SUPER_ADMIN);
  if (isMarketer(user)) roles.push(UserRole.MARKETER);
  if (isAccountant(user)) roles.push(UserRole.ACCOUNTANT);

  return roles;
};

// Get user's highest role
export const getHighestRole = (user: { role: string }) => {
  if (isSuperAdmin(user)) return UserRole.SUPER_ADMIN;
  if (isAdmin(user)) return UserRole.ADMIN;
  if (isMarketer(user)) return UserRole.MARKETER;
  if (isAccountant(user)) return UserRole.ACCOUNTANT;
  if (isAgent(user)) return UserRole.AGENT;
  return UserRole.USER;
};
