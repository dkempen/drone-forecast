import { Case, CasePipe } from './case.pipe';

describe('CasePipe', () => {
  let pipe: CasePipe;

  beforeEach(() => {
    pipe = new CasePipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('original', () => {
    it('should return the value unchanged by default', () => {
      const value = 'Hello World';

      expect(pipe.transform(value)).toBe(value);
    });

    it('should return the value unchanged explicitly', () => {
      const value = 'HeLLo WoRLD';

      expect(pipe.transform(value, 'original')).toBe(value);
    });
  });

  describe('upper', () => {
    it('should convert the value to uppercase', () => {
      expect(pipe.transform('Hello World', 'upper')).toBe('HELLO WORLD');
    });
  });

  describe('lower', () => {
    it('should convert the value to lowercase', () => {
      expect(pipe.transform('Hello World', 'lower')).toBe('hello world');
    });
  });

  describe('title', () => {
    it('should capitalize the first character of each word', () => {
      expect(pipe.transform('hello world', 'title')).toBe('Hello World');
    });

    it('should preserve the casing of the remaining characters', () => {
      expect(pipe.transform('hELLO wORLD', 'title')).toBe('HELLO WORLD');
    });
  });

  describe('sentence', () => {
    it('should capitalize the first character and lowercase the rest', () => {
      expect(pipe.transform('hELLO WORLD', 'sentence')).toBe('Hello world');
    });

    it('should return an empty string for an empty value', () => {
      expect(pipe.transform('', 'sentence')).toBe('');
    });
  });

  describe('edge cases', () => {
    it('should handle an empty string', () => {
      expect(pipe.transform('')).toBe('');
    });

    it('should handle whitespace', () => {
      expect(pipe.transform('  Hello World  ', 'upper')).toBe('  HELLO WORLD  ');
    });

    it('should handle numbers in a string', () => {
      expect(pipe.transform('hello 123 world', 'title')).toBe('Hello 123 World');
    });

    it('should handle punctuation', () => {
      expect(pipe.transform('hello, world!', 'title')).toBe('Hello, World!');
    });

    it('should return the original value for an unsupported casing', () => {
      expect(pipe.transform('Hello World', 'unsupported' as Case)).toBe('Hello World');
    });
  });
});
