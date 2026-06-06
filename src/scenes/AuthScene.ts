import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../utils/constants';
import { authService } from '../services/auth';

type AuthTab = 'login' | 'register';

export class AuthScene extends Phaser.Scene {
  private overlay!: HTMLElement;
  private card!: HTMLElement;
  private currentTab: AuthTab = 'login';

  constructor() {
    super({ key: 'AuthScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.background);

    // 标题 - Canvas 层
    this.add
      .text(GAME_WIDTH / 2, 45, 'NEON SNAKE', {
        fontFamily: 'monospace',
        fontSize: '36px',
        color: '#00ff88',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 78, '霓虹贪吃蛇 · 闯关模式', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#666688',
      })
      .setOrigin(0.5);

    // 如果已有会话，自动跳转
    if (authService.isLoggedIn) {
      this.showAutoLogin();
      this.time.delayedCall(400, () => this.scene.start('MenuScene'));
      return;
    }

    // 构建 DOM 表单
    this.buildAuthForm();
  }

  private showAutoLogin(): void {
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '✓ 自动登录中...', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#00ff88',
      })
      .setOrigin(0.5);
  }

  private buildAuthForm(): void {
    this.overlay = document.getElementById('auth-overlay')!;
    this.overlay.classList.add('active');

    this.card = document.createElement('div');
    this.card.className = 'auth-card';
    this.overlay.appendChild(this.card);

    // Tab 切换
    const tabs = document.createElement('div');
    tabs.className = 'auth-tabs';

    const loginTab = document.createElement('button');
    loginTab.className = 'auth-tab active';
    loginTab.textContent = '登录';
    loginTab.onclick = () => this.switchTab('login');

    const regTab = document.createElement('button');
    regTab.className = 'auth-tab';
    regTab.textContent = '注册';
    regTab.onclick = () => this.switchTab('register');

    tabs.appendChild(loginTab);
    tabs.appendChild(regTab);
    this.card.appendChild(tabs);

    // 表单区域
    const form = document.createElement('div');
    form.id = 'auth-form';
    this.card.appendChild(form);

    // 邮箱字段
    const emailField = this.createField('email', '邮箱', 'email', 'user@example.com');
    form.appendChild(emailField);

    // 昵称字段（仅注册时显示）
    const usernameField = this.createField('username', '昵称', 'text', '你的游戏昵称');
    usernameField.style.display = 'none';
    form.appendChild(usernameField);

    // 密码字段
    const pwdField = this.createField('password', '密码', 'password', '••••••••');
    form.appendChild(pwdField);

    // 错误消息
    const errorBox = document.createElement('div');
    errorBox.className = 'auth-error';
    errorBox.id = 'auth-error';
    form.appendChild(errorBox);

    // 成功消息
    const successBox = document.createElement('div');
    successBox.className = 'auth-success';
    successBox.id = 'auth-success';
    form.appendChild(successBox);

    // 提交按钮
    const submitBtn = document.createElement('button');
    submitBtn.className = 'auth-submit';
    submitBtn.id = 'auth-submit';
    submitBtn.textContent = '登录';
    submitBtn.onclick = () => this.handleSubmit();
    form.appendChild(submitBtn);

    // 分隔线
    const divider = document.createElement('div');
    divider.className = 'auth-divider';
    divider.textContent = '或';
    form.appendChild(divider);

    // 游客模式
    const guestBtn = document.createElement('button');
    guestBtn.className = 'auth-guest-btn';
    guestBtn.textContent = '🎮 游客模式（跳过登录）';
    guestBtn.onclick = () => this.loginAsGuest();
    form.appendChild(guestBtn);

    // 键盘监听：回车提交
    // 同时阻止 Phaser 捕获表单内的键盘输入（WASD 等）
    const onKeydown = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Enter') this.handleSubmit();
    };
    form.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('keydown', onKeydown);
      // 额外阻止 keyup/keypress 冒泡到 Phaser
      inp.addEventListener('keyup', (e) => e.stopPropagation());
      inp.addEventListener('keypress', (e) => e.stopPropagation());
    });
  }

  private createField(
    id: string,
    label: string,
    type: string,
    placeholder: string
  ): HTMLElement {
    const div = document.createElement('div');
    div.className = 'auth-field';

    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.htmlFor = `auth-${id}`;
    div.appendChild(lbl);

    const input = document.createElement('input');
    input.type = type;
    input.id = `auth-${id}`;
    input.placeholder = placeholder;
    input.autocomplete = type === 'password' ? 'current-password' : 'on';
    div.appendChild(input);

    return div;
  }

  private switchTab(tab: AuthTab): void {
    this.currentTab = tab;
    const tabs = this.card.querySelectorAll('.auth-tab');
    tabs.forEach((t) => t.classList.remove('active'));
    tabs[tab === 'login' ? 0 : 1].classList.add('active');

    const submitBtn = document.getElementById('auth-submit')!;
    submitBtn.textContent = tab === 'login' ? '登录' : '注册';

    const usernameField = document.getElementById('auth-username')?.parentElement!;
    usernameField.style.display = tab === 'register' ? 'block' : 'none';

    this.hideMessages();
  }

  private async handleSubmit(): Promise<void> {
    this.hideMessages();

    const email = (document.getElementById('auth-email') as HTMLInputElement).value.trim();
    const password = (document.getElementById('auth-password') as HTMLInputElement).value;
    const username =
      (document.getElementById('auth-username') as HTMLInputElement)?.value.trim() || '';

    // 基本验证
    if (!email) {
      this.showError('请输入邮箱地址');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.showError('邮箱格式不正确');
      return;
    }
    if (password.length < 6) {
      this.showError('密码至少需要 6 位字符');
      return;
    }
    if (this.currentTab === 'register' && !username) {
      this.showError('请输入昵称');
      return;
    }

    this.setLoading(true);

    try {
      let user;
      if (this.currentTab === 'register') {
        user = await authService.signUp(email, password, username);
        this.showSuccess('注册成功！正在进入游戏...');
      } else {
        user = await authService.signIn(email, password);
        this.showSuccess('登录成功！正在进入游戏...');
      }
      this.time.delayedCall(600, () => this.enterGame());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '操作失败，请重试';
      // 友好的错误信息
      if (msg.includes('User already registered') || msg.includes('already exists')) {
        this.showError('该邮箱已注册，请切换到登录');
      } else if (msg.includes('Invalid login') || msg.includes('wrong')) {
        this.showError('邮箱或密码错误');
      } else if (msg.includes('Email not confirmed')) {
        this.showError('请先验证邮箱后再登录');
      } else {
        this.showError(msg);
      }
    } finally {
      this.setLoading(false);
    }
  }

  private loginAsGuest(): void {
    authService.signInAsGuest();
    this.enterGame();
  }

  private enterGame(): void {
    this.destroyForm();
    this.scene.start('MenuScene');
  }

  private setLoading(loading: boolean): void {
    const btn = document.getElementById('auth-submit') as HTMLButtonElement;
    btn.disabled = loading;
    if (loading) {
      btn.innerHTML = '<span class="auth-spinner"></span>处理中...';
    } else {
      btn.textContent = this.currentTab === 'login' ? '登录' : '注册';
    }
  }

  private showError(msg: string): void {
    const box = document.getElementById('auth-error')!;
    box.textContent = msg;
    box.classList.add('show');
  }

  private showSuccess(msg: string): void {
    const box = document.getElementById('auth-success')!;
    box.textContent = msg;
    box.classList.add('show');
  }

  private hideMessages(): void {
    document.getElementById('auth-error')?.classList.remove('show');
    document.getElementById('auth-success')?.classList.remove('show');
  }

  private destroyForm(): void {
    if (this.overlay) {
      this.overlay.classList.remove('active');
      this.overlay.innerHTML = '';
    }
  }

  shutdown(): void {
    this.destroyForm();
  }
}
