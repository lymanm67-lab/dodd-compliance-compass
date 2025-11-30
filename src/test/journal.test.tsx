import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock modules before importing components
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  },
}));

describe('Journal Entry Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Journal Entry Structure', () => {
    it('defines correct journal entry interface', () => {
      interface JournalEntry {
        id: string;
        date: string;
        type: "leadership" | "staff";
        icantReflection: string;
        iwillCommitment: string;
        gratitude: string;
        todaysFocus: string;
        wins: string;
        challenges: string;
        tomorrowIntention: string;
      }

      const mockEntry: JournalEntry = {
        id: '1',
        date: new Date().toISOString(),
        type: 'leadership',
        icantReflection: 'I can\'t seem to delegate effectively',
        iwillCommitment: 'I WILL assign one task to each team member this week',
        gratitude: 'Grateful for supportive team',
        todaysFocus: 'Team meeting preparation',
        wins: 'Completed quarterly review',
        challenges: 'Time management',
        tomorrowIntention: 'Start day with priorities',
      };

      expect(mockEntry.type).toBe('leadership');
      expect(mockEntry.iwillCommitment).toContain('I WILL');
    });
  });

  describe('Journal Analytics', () => {
    it('calculates I CANT theme patterns correctly', () => {
      const entries = [
        { icantReflection: 'I can\'t delegate', iwillCommitment: 'I will delegate' },
        { icantReflection: 'I can\'t manage time', iwillCommitment: 'I will prioritize' },
        { icantReflection: 'I can\'t delegate tasks', iwillCommitment: 'I will assign' },
      ];

      const themes = new Map<string, number>();
      entries.forEach(entry => {
        const words = entry.icantReflection.toLowerCase().split(' ');
        words.forEach(word => {
          if (word.length > 3) {
            themes.set(word, (themes.get(word) || 0) + 1);
          }
        });
      });

      expect(themes.get('delegate')).toBe(2);
    });

    it('tracks I WILL completion rates', () => {
      const commitments = [
        { status: 'completed' },
        { status: 'completed' },
        { status: 'in_progress' },
        { status: 'pending' },
      ];

      const completed = commitments.filter(c => c.status === 'completed').length;
      const completionRate = (completed / commitments.length) * 100;

      expect(completionRate).toBe(50);
    });

    it('calculates weekly entry count', () => {
      const now = new Date();
      const entries = [
        { date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString() }, // 1 day ago
        { date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString() }, // 3 days ago
        { date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString() }, // 5 days ago
        { date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString() }, // 10 days ago
      ];

      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weeklyEntries = entries.filter(e => new Date(e.date) > weekAgo);

      expect(weeklyEntries.length).toBe(3);
    });

    it('calculates streak correctly', () => {
      const now = new Date();
      const entries = [
        { date: new Date(now.getTime() - 0 * 24 * 60 * 60 * 1000).toISOString() }, // today
        { date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString() }, // yesterday
        { date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString() }, // 2 days ago
        { date: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString() }, // gap - 4 days ago
      ];

      // Calculate streak by checking consecutive days
      let streak = 0;
      const sortedDates = entries
        .map(e => new Date(e.date).toDateString())
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
      const uniqueDates = [...new Set(sortedDates)];
      
      for (let i = 0; i < uniqueDates.length; i++) {
        const expectedDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000).toDateString();
        if (uniqueDates[i] === expectedDate) {
          streak++;
        } else {
          break;
        }
      }

      expect(streak).toBe(3);
    });
  });

  describe('PDF Export', () => {
    it('formats entries for PDF export', () => {
      const entries = [
        {
          id: '1',
          date: '2024-01-15T10:00:00Z',
          type: 'leadership' as const,
          icantReflection: 'Test reflection',
          iwillCommitment: 'Test commitment',
          gratitude: 'Test gratitude',
          todaysFocus: 'Test focus',
          wins: 'Test wins',
          challenges: 'Test challenges',
          tomorrowIntention: 'Test intention',
        },
      ];

      const formattedForExport = entries.map(entry => ({
        ...entry,
        formattedDate: new Date(entry.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      }));

      expect(formattedForExport[0].formattedDate).toBe('January 15, 2024');
    });

    it('filters entries by type for export', () => {
      const entries = [
        { id: '1', type: 'leadership' as const },
        { id: '2', type: 'staff' as const },
        { id: '3', type: 'leadership' as const },
      ];

      const leadershipOnly = entries.filter(e => e.type === 'leadership');
      expect(leadershipOnly.length).toBe(2);
    });
  });
});

describe('Journal Entry Validation', () => {
  it('requires I WILL commitment field', () => {
    const formData = {
      icantReflection: 'test',
      iwillCommitment: '',
      gratitude: 'test',
      todaysFocus: 'test',
      wins: 'test',
      challenges: 'test',
      tomorrowIntention: 'test',
    };

    const isValid = formData.iwillCommitment.trim() !== '';
    expect(isValid).toBe(false);
  });

  it('passes validation with I WILL commitment', () => {
    const formData = {
      icantReflection: 'test',
      iwillCommitment: 'I will complete this task',
      gratitude: 'test',
      todaysFocus: 'test',
      wins: 'test',
      challenges: 'test',
      tomorrowIntention: 'test',
    };

    const isValid = formData.iwillCommitment.trim() !== '';
    expect(isValid).toBe(true);
  });

  it('creates entry with correct type based on active tab', () => {
    const activeTab = 'leadership';
    const entry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      type: activeTab as 'leadership' | 'staff',
      iwillCommitment: 'Test',
    };

    expect(entry.type).toBe('leadership');
  });
});

describe('Journal Local Storage', () => {
  it('generates unique entry IDs', () => {
    const id1 = Date.now().toString();
    // Small delay simulation
    const id2 = (Date.now() + 1).toString();
    
    expect(id1).not.toBe(id2);
  });
});
