import 'dayjs/locale/es';
import dayjsGenerateConfig from '../src/generate/dayjs';

describe('Generate: es_US without es-us locale data', () => {
  it('falls back to es for formatting and parsing', () => {
    const date = dayjsGenerateConfig.locale.parse('es_US', '15 enero 2018', ['D MMMM YYYY'])!;

    expect(date.isValid()).toBe(true);
    expect(dayjsGenerateConfig.locale.format('es_US', date, 'MMMM')).toEqual('enero');
    expect(dayjsGenerateConfig.locale.format('es_US', date, 'dddd')).toEqual('lunes');
  });
});
