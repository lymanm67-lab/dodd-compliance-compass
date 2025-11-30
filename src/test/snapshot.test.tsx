import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock modules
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
      insert: vi.fn().mockResolvedValue({ data: {}, error: null }),
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: {}, error: null }),
    },
  },
}));

type TrafficLight = 'green' | 'yellow' | 'red';

describe('Compliance Snapshot Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Domain Progress Tracking', () => {
    it('tracks question answers by domain', () => {
      const answers: Record<string, TrafficLight> = {};
      const domains = ['structure', 'compliance', 'accountability', 'leadership', 'excellence'];
      const questionsPerDomain = 5;

      // Simulate answering questions
      domains.forEach((domain) => {
        for (let i = 0; i < questionsPerDomain; i++) {
          answers[`${domain}-q${i}`] = 'green';
        }
      });

      const totalQuestions = domains.length * questionsPerDomain;
      const answeredQuestions = Object.keys(answers).length;
      const progressPercent = (answeredQuestions / totalQuestions) * 100;

      expect(progressPercent).toBe(100);
    });

    it('validates all domains complete before calculation', () => {
      const answers: Record<string, TrafficLight> = {
        'structure-q1': 'green',
        'structure-q2': 'green',
        // Missing other domains
      };

      const domains = ['structure', 'compliance', 'accountability', 'leadership', 'excellence'];
      
      const isDomainComplete = (domainId: string): boolean => {
        const domainAnswers = Object.keys(answers).filter(key => key.startsWith(domainId));
        return domainAnswers.length >= 5; // Assume 5 questions per domain
      };

      const allComplete = domains.every(d => isDomainComplete(d));
      expect(allComplete).toBe(false);
    });

    it('identifies unanswered questions in domain', () => {
      const answers: Record<string, TrafficLight> = {
        'structure-q0': 'green',
        'structure-q1': 'green',
        'structure-q3': 'yellow',
      };

      const domainQuestions = ['structure-q0', 'structure-q1', 'structure-q2', 'structure-q3', 'structure-q4'];
      const unanswered = domainQuestions.filter(q => !answers[q]);

      expect(unanswered).toContain('structure-q2');
      expect(unanswered).toContain('structure-q4');
      expect(unanswered.length).toBe(2);
    });
  });

  describe('Result Calculation', () => {
    const calculateStatus = (answers: TrafficLight[]): TrafficLight => {
      const redCount = answers.filter(a => a === 'red').length;
      const yellowCount = answers.filter(a => a === 'yellow').length;
      const greenCount = answers.filter(a => a === 'green').length;
      
      if (redCount >= 2 || (redCount >= 1 && greenCount < 3)) return 'red';
      if (yellowCount >= 2 || redCount === 1) return 'yellow';
      return 'green';
    };

    it('calculates green status when all answers are green', () => {
      const domainAnswers: TrafficLight[] = ['green', 'green', 'green', 'green', 'green'];
      expect(calculateStatus(domainAnswers)).toBe('green');
    });

    it('calculates yellow status with mixed answers', () => {
      const domainAnswers: TrafficLight[] = ['green', 'green', 'yellow', 'yellow', 'green'];
      expect(calculateStatus(domainAnswers)).toBe('yellow');
    });

    it('calculates red status with two red answers', () => {
      const domainAnswers: TrafficLight[] = ['red', 'red', 'yellow', 'green', 'green'];
      expect(calculateStatus(domainAnswers)).toBe('red');
    });

    it('calculates red status with one red and few greens', () => {
      const domainAnswers: TrafficLight[] = ['red', 'yellow', 'yellow', 'yellow', 'green'];
      expect(calculateStatus(domainAnswers)).toBe('red');
    });

    it('calculates yellow status with one red and many greens', () => {
      const domainAnswers: TrafficLight[] = ['red', 'green', 'green', 'green', 'green'];
      expect(calculateStatus(domainAnswers)).toBe('yellow');
    });
  });

  describe('Progress Persistence', () => {
    it('creates correct progress object structure', () => {
      const progress = {
        answers: { 'q1': 'green' as TrafficLight, 'q2': 'yellow' as TrafficLight },
        currentDomainIndex: 2,
        savedAt: new Date().toISOString(),
      };

      expect(progress.answers['q1']).toBe('green');
      expect(progress.currentDomainIndex).toBe(2);
      expect(progress.savedAt).toBeDefined();
    });

    it('parses restored progress correctly', () => {
      const savedProgress = {
        answers: { 'q1': 'green' },
        currentDomainIndex: 1,
      };

      const jsonString = JSON.stringify(savedProgress);
      const restored = JSON.parse(jsonString);
      
      expect(restored.answers['q1']).toBe('green');
      expect(restored.currentDomainIndex).toBe(1);
    });

    it('handles empty localStorage gracefully', () => {
      const loadSavedProgress = () => {
        try {
          const saved = null; // Simulating localStorage.getItem returning null
          if (saved) {
            const parsed = JSON.parse(saved);
            return {
              answers: parsed.answers || {},
              currentDomainIndex: parsed.currentDomainIndex || 0
            };
          }
        } catch {
          // Handle error
        }
        return { answers: {}, currentDomainIndex: 0 };
      };

      const progress = loadSavedProgress();
      expect(progress.answers).toEqual({});
      expect(progress.currentDomainIndex).toBe(0);
    });
  });

  describe('Qualifying Questions', () => {
    it('validates qualifying answers before completion', () => {
      interface QualifyingAnswers {
        workedWithConsultant: 'yes' | 'no' | null;
        budgetTier: string | null;
        email: string;
      }

      const answers: QualifyingAnswers = {
        workedWithConsultant: null,
        budgetTier: null,
        email: '',
      };

      const isComplete = answers.workedWithConsultant !== null && answers.budgetTier !== null;
      expect(isComplete).toBe(false);
    });

    it('passes validation with complete answers', () => {
      const answers = {
        workedWithConsultant: 'yes' as const,
        budgetTier: 'tier-2',
        email: 'test@example.com',
      };

      const isComplete = answers.workedWithConsultant !== null && answers.budgetTier !== null;
      expect(isComplete).toBe(true);
    });

    it('validates email format correctly', () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      expect(emailRegex.test('invalid-email')).toBe(false);
      expect(emailRegex.test('valid@email.com')).toBe(true);
      expect(emailRegex.test('another.valid@subdomain.email.co.uk')).toBe(true);
      expect(emailRegex.test('')).toBe(false);
    });
  });

  describe('Results Summary', () => {
    it('counts domain statuses correctly', () => {
      const results: Record<string, TrafficLight> = {
        structure: 'green',
        compliance: 'yellow',
        accountability: 'red',
        leadership: 'green',
        excellence: 'yellow',
      };

      const greenCount = Object.values(results).filter(s => s === 'green').length;
      const yellowCount = Object.values(results).filter(s => s === 'yellow').length;
      const redCount = Object.values(results).filter(s => s === 'red').length;

      expect(greenCount).toBe(2);
      expect(yellowCount).toBe(2);
      expect(redCount).toBe(1);
    });

    it('formats snapshot date correctly', () => {
      const snapshotDate = '2024-01-15T10:30:00Z';
      const formatted = new Date(snapshotDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      expect(formatted).toBe('January 15, 2024');
    });
  });
});

describe('Snapshot Comparison', () => {
  it('compares two snapshots correctly', () => {
    const oldResults = { structure: 'red' as TrafficLight, compliance: 'yellow' as TrafficLight };
    const newResults = { structure: 'green' as TrafficLight, compliance: 'green' as TrafficLight };

    const statusOrder = { red: 0, yellow: 1, green: 2 };
    
    const improvements = Object.keys(newResults).filter(key => {
      return statusOrder[newResults[key as keyof typeof newResults]] > 
             statusOrder[oldResults[key as keyof typeof oldResults]];
    });

    expect(improvements.length).toBe(2);
    expect(improvements).toContain('structure');
    expect(improvements).toContain('compliance');
  });

  it('identifies regressions', () => {
    const oldResults = { structure: 'green' as TrafficLight };
    const newResults = { structure: 'yellow' as TrafficLight };

    const statusOrder = { red: 0, yellow: 1, green: 2 };
    
    const regressions = Object.keys(newResults).filter(key => {
      return statusOrder[newResults[key as keyof typeof newResults]] < 
             statusOrder[oldResults[key as keyof typeof oldResults]];
    });

    expect(regressions.length).toBe(1);
    expect(regressions).toContain('structure');
  });

  it('identifies unchanged domains', () => {
    const oldResults = { structure: 'green' as TrafficLight };
    const newResults = { structure: 'green' as TrafficLight };

    const statusOrder = { red: 0, yellow: 1, green: 2 };
    
    const unchanged = Object.keys(newResults).filter(key => {
      return statusOrder[newResults[key as keyof typeof newResults]] === 
             statusOrder[oldResults[key as keyof typeof oldResults]];
    });

    expect(unchanged.length).toBe(1);
  });
});

describe('Budget Tier Selection', () => {
  const budgetTiers = [
    { id: 'tier-1', range: '$500 - $1,000', title: 'Compliance Quick Start' },
    { id: 'tier-2', range: '$1,000 - $2,500', title: 'Guided Improvement Plan' },
    { id: 'tier-3', range: '$2,500 - $5,000', title: 'Compliance Overhaul' },
    { id: 'tier-4', range: '$5,000+', title: 'Full-Service Implementation' },
  ];

  it('finds selected tier by id', () => {
    const selectedTierId = 'tier-2';
    const selectedTier = budgetTiers.find(t => t.id === selectedTierId);

    expect(selectedTier?.title).toBe('Guided Improvement Plan');
    expect(selectedTier?.range).toBe('$1,000 - $2,500');
  });

  it('returns undefined for invalid tier id', () => {
    const selectedTierId = 'invalid-tier';
    const selectedTier = budgetTiers.find(t => t.id === selectedTierId);

    expect(selectedTier).toBeUndefined();
  });
});
