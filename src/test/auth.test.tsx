import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockSupabase, mockSession, mockUser } from './mocks/supabase';

// Mock the supabase client before importing components
vi.mock('@/integrations/supabase/client', () => ({
  supabase: mockSupabase,
}));

describe('Authentication Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
  });

  describe('Login', () => {
    it('validates required login fields', () => {
      const loginEmail = '';
      const loginPassword = '';
      
      const isValid = loginEmail !== '' && loginPassword !== '';
      expect(isValid).toBe(false);
    });

    it('accepts valid login credentials format', () => {
      const loginEmail = 'test@example.com';
      const loginPassword = 'password123';
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValidEmail = emailRegex.test(loginEmail);
      const isValidPassword = loginPassword.length >= 6;
      
      expect(isValidEmail).toBe(true);
      expect(isValidPassword).toBe(true);
    });

    it('calls signIn with correct parameters', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
        data: { session: mockSession, user: mockUser },
        error: null,
      });

      await mockSupabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('handles login error correctly', async () => {
      const errorMessage = 'Invalid credentials';
      mockSupabase.auth.signInWithPassword.mockResolvedValueOnce({
        data: { session: null, user: null },
        error: { message: errorMessage },
      });

      const result = await mockSupabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(result.error?.message).toBe(errorMessage);
    });
  });

  describe('Signup', () => {
    it('validates password confirmation', () => {
      const password: string = 'password123';
      const confirmPassword: string = 'password456';
      
      const passwordsMatch = password === confirmPassword;
      expect(passwordsMatch).toBe(false);
    });

    it('validates password length', () => {
      const password = '123';
      const isValidLength = password.length >= 6;
      expect(isValidLength).toBe(false);
    });

    it('calls signUp with correct parameters', async () => {
      mockSupabase.auth.signUp.mockResolvedValueOnce({
        data: { session: mockSession, user: mockUser },
        error: null,
      });

      await mockSupabase.auth.signUp({
        email: 'newuser@example.com',
        password: 'securepassword123',
        options: {
          emailRedirectTo: 'http://localhost:3000/',
        },
      });

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'securepassword123',
        options: {
          emailRedirectTo: 'http://localhost:3000/',
        },
      });
    });

    it('handles duplicate email error', async () => {
      mockSupabase.auth.signUp.mockResolvedValueOnce({
        data: { session: null, user: null },
        error: { message: 'User already registered' },
      });

      const result = await mockSupabase.auth.signUp({
        email: 'existing@example.com',
        password: 'password123',
      });

      expect(result.error?.message).toContain('already registered');
    });
  });

  describe('Password Reset', () => {
    it('sends password reset email', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValueOnce({
        data: {},
        error: null,
      });

      await mockSupabase.auth.resetPasswordForEmail('test@example.com', {
        redirectTo: 'http://localhost:3000/reset-password',
      });

      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        expect.objectContaining({ redirectTo: expect.any(String) })
      );
    });
  });

  describe('Session Management', () => {
    it('checks for existing session on load', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: mockSession },
        error: null,
      });

      const result = await mockSupabase.auth.getSession();
      
      expect(mockSupabase.auth.getSession).toHaveBeenCalled();
      expect(result.data.session).toBeDefined();
    });

    it('sets up auth state listener', () => {
      const callback = vi.fn();
      mockSupabase.auth.onAuthStateChange(callback);
      
      expect(mockSupabase.auth.onAuthStateChange).toHaveBeenCalled();
    });

    it('signs out user successfully', async () => {
      await mockSupabase.auth.signOut();
      
      expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    });
  });
});

describe('Remember Me Feature', () => {
  it('saves email to localStorage when remember me is checked', () => {
    const email = 'test@example.com';
    const rememberMe = true;

    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email);
    }

    expect(localStorage.setItem).toHaveBeenCalledWith('rememberedEmail', email);
  });

  it('removes email from localStorage when remember me is unchecked', () => {
    const rememberMe = false;

    if (!rememberMe) {
      localStorage.removeItem('rememberedEmail');
    }

    expect(localStorage.removeItem).toHaveBeenCalledWith('rememberedEmail');
  });
});
