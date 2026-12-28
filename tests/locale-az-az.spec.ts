import azAZ from '../src/locale/az_AZ';

describe('az_AZ locale', () => {
  it('uses Azerbaijani for today', () => {
    expect(azAZ.today).toBe('Bu gün');
    expect(azAZ.backToToday).toBe('Bu günə qayıt');
  });

  it('labels the previous navigation buttons as previous, not last', () => {
    expect(azAZ.previousYear).toBe('Əvvəlki il');
    expect(azAZ.previousDecade).toBe('Əvvəlki onillik');
    expect(azAZ.previousCentury).toBe('Əvvəlki əsr');
  });
});
