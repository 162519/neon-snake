/**
 * 认证服务 — Supabase Auth REST API
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export interface User {
  id: string;
  email: string;
  username: string;
}

export class AuthService {
  private state: {
    user: User | null;
    isGuest: boolean;
    token: string | null;
  };

  constructor() {
    this.state = { user: null, isGuest: false, token: null };
    this.restoreSession();
  }

  get currentUser(): User | null { return this.state.user; }
  get isLoggedIn(): boolean { return !!this.state.user && !this.state.isGuest; }
  get isGuest(): boolean { return this.state.isGuest; }

  // ---- 注册 ----
  async signUp(email: string, password: string, username: string): Promise<User> {
    const body = JSON.stringify({
      email,
      password,
      data: { username },
    });

    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
      },
      body,
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.msg || data.message || '注册失败';
      if (msg.includes('already registered') || msg.includes('already exists')) {
        throw new Error('该邮箱已注册，请直接登录');
      }
      throw new Error(msg);
    }

    // Supabase 如果开启了邮箱确认，返回的 user 没有 confirmed
    // access_token 可能为空（需要确认邮箱后才返回）
    if (!data.access_token) {
      throw new Error('注册成功！请检查邮箱并确认后再登录。或前往 Supabase 后台关闭邮箱验证。');
    }

    this.setSession(data.access_token, {
      id: data.user?.id || '',
      email,
      username,
    });
    return this.state.user!;
  }

  // ---- 登录 ----
  async signIn(email: string, password: string): Promise<User> {
    const body = JSON.stringify({ email, password });

    // Supabase 的 password grant 需要 get param 方式
    const url = `${SUPABASE_URL}/auth/v1/token?grant_type=password`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
      },
      body,
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.error_description || data.msg || data.message || '登录失败';
      if (msg.includes('Invalid login') || msg.includes('invalid')) {
        throw new Error('邮箱或密码错误');
      }
      if (msg.includes('not confirmed') || msg.includes('Email not confirmed')) {
        throw new Error('邮箱尚未验证，请先确认邮箱');
      }
      throw new Error(msg);
    }

    if (!data.access_token) {
      throw new Error('登录失败：未获取到令牌');
    }

    this.setSession(data.access_token, {
      id: data.user?.id || '',
      email,
      username: data.user?.user_metadata?.username || email.split('@')[0],
    });
    return this.state.user!;
  }

  // ---- 游客 ----
  signInAsGuest(): User {
    const guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.state.user = { id: guestId, email: '', username: '游客' };
    this.state.isGuest = true;
    this.state.token = null;
    return this.state.user;
  }

  // ---- 登出 ----
  signOut(): void {
    this.state = { user: null, isGuest: false, token: null };
    localStorage.removeItem('neon_snake_token');
    localStorage.removeItem('neon_snake_user');
  }

  // ---- 内部 ----
  private setSession(token: string, user: User): void {
    this.state.token = token;
    this.state.user = user;
    this.state.isGuest = false;
    localStorage.setItem('neon_snake_token', token);
    localStorage.setItem('neon_snake_user', JSON.stringify(user));
  }

  private restoreSession(): void {
    const token = localStorage.getItem('neon_snake_token');
    const userStr = localStorage.getItem('neon_snake_user');
    if (token && userStr) {
      try {
        this.state.token = token;
        this.state.user = JSON.parse(userStr);
        this.state.isGuest = false;
      } catch {
        this.signOut();
      }
    }
  }
}

export const authService = new AuthService();
