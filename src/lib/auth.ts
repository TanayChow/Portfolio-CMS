export function verifyAdminPassword(input: string): boolean {
  return input === process.env.ADMIN_PASSWORD
}
