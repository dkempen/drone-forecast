import { AbbreviatePipe } from './abbreviate.pipe';

describe('AbbreviatePipe', () => {
  const pipe = new AbbreviatePipe();

  it('abbreviates to the first syllable onset', () => {
    expect(pipe.transform('condition')).toBe('cond.');
    expect(pipe.transform('Conditions')).toBe('Cond.');
    expect(pipe.transform('Temperature')).toBe('Temp.');
  });

  it('abbreviates a sentence using its first word', () => {
    expect(pipe.transform('Wind speed')).toBe('Wind.');
  });

  it('trims whitespace and preserves an empty value', () => {
    expect(pipe.transform('  Temperature  ')).toBe('Temp.');
    expect(pipe.transform('   ')).toBe('');
  });
});
