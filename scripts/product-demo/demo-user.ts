const demoUser = {
  can: () => true,
  companyTimeZone: 'America/Chicago',
  employeeId: 1,
  userId: 1,
  user: { employeeId: 1 },
  features: {},
  capabilities: { roles: [] },
}
export const useAuth = () => demoUser
export const useCan = () => true
export const useFeature = (key: string) =>
  ['quotes', 'delayed_jobs'].includes(key)
export const AuthProvider = ({ children }) => children
