import { cn } from '../utils';

describe('Utils', () => {
  describe('cn (class name utility)', () => {
    it('should combine class names correctly', () => {
      expect(cn('class1', 'class2')).toContain('class1');
      expect(cn('class1', 'class2')).toContain('class2');
    });

    it('should handle conditional classes', () => {
      expect(cn('base', true && 'conditional')).toContain('base');
      expect(cn('base', true && 'conditional')).toContain('conditional');
      expect(cn('base', false && 'hidden')).toContain('base');
      expect(cn('base', false && 'hidden')).not.toContain('hidden');
    });

    it('should handle undefined and null values', () => {
      expect(cn('base', undefined, null)).toContain('base');
      expect(cn(undefined, 'class')).toContain('class');
    });

    it('should handle empty strings', () => {
      expect(cn('base', '', 'other')).toContain('base');
      expect(cn('base', '', 'other')).toContain('other');
    });

    it('should handle array inputs', () => {
      expect(cn(['class1', 'class2'])).toContain('class1');
      expect(cn(['class1', 'class2'])).toContain('class2');
    });

    it('should handle object inputs with boolean values', () => {
      expect(cn({ active: true, disabled: false })).toContain('active');
      expect(cn({ active: true, disabled: false })).not.toContain('disabled');
    });

    it('should handle complex combinations', () => {
      const result = cn(
        'base',
        { active: true, hidden: false },
        ['extra', 'classes'],
        'final'
      );
      expect(result).toContain('base');
      expect(result).toContain('active');
      expect(result).toContain('extra');
      expect(result).toContain('classes');
      expect(result).toContain('final');
      expect(result).not.toContain('hidden');
    });

    it('should return empty string when no valid classes', () => {
      const result = cn(false, null, undefined, '');
      expect(result).toBe('');
    });
  });
});
