import { DatabaseService } from '../dist/database/database.service.js';

// Integration fixtures only. Authentication and factor verification are
// exercised separately in auth.integration.mjs and the MFA service spec.
export async function createTestSession(app, sessions, accountId) {
  const user = await sessions.loadUser(accountId);
  if (!user?.permissions.includes('VAN_HANH_HE_THONG')) return sessions.create(accountId);
  const factorAt = new Date();
  await app.get(DatabaseService).getPool().execute(
    `INSERT INTO TaiKhoanMfa (taiKhoanId, biMatMaHoa, maKhoiPhucBam, thoiDiemCapNhat)
     VALUES (?, ?, JSON_ARRAY(), ?)
     ON DUPLICATE KEY UPDATE biMatMaHoa = COALESCE(biMatMaHoa, ?), thoiDiemCapNhat = ?`,
    [accountId, Buffer.from('synthetic-factor'), factorAt, Buffer.from('synthetic-factor'), factorAt],
  );
  return sessions.create(accountId, undefined, undefined, factorAt);
}
