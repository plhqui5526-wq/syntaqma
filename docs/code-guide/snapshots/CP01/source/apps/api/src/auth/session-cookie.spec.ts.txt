import { cookieOptions, readSessionCookie } from './session-cookie.js';
describe('session cookies', () => {
  afterEach(() => vi.unstubAllEnvs());
  it('finds only the named cookie and handles corrupt encoding', () => {
    expect(
      readSessionCookie('other=1; syntaqma_session=valid-token; other=2'),
    ).toBe('valid-token');
    expect(readSessionCookie('syntaqma_session=%broken')).toBeUndefined();
    expect(readSessionCookie()).toBeUndefined();
  });
  it('uses HttpOnly, SameSite and HTTPS in production', () => {
    vi.stubEnv('WEB_ORIGIN', 'https://syntaqma.example');
    vi.stubEnv('NODE_ENV', 'production');
    expect(cookieOptions(new Date())).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });
  });
  it('refuses an insecure production origin', () => {
    vi.stubEnv('WEB_ORIGIN', 'http://localhost:5173');
    vi.stubEnv('NODE_ENV', 'production');
    expect(() => cookieOptions(new Date())).toThrow('WEB_ORIGIN');
  });
});
