import { BadRequestException } from '@nestjs/common';
import { NormalizeCoordinatesPipe } from './normalize-coordinates.pipe.js';

describe('NormalizeCoordinatesPipe', () => {
  const pipe = new NormalizeCoordinatesPipe();

  it('rounds valid coordinates to 4 decimal places', () => {
    const result = pipe.transform({
      latitude: 31.549722,
      longitude: 74.343611,
    });

    expect(result).toEqual({
      latitude: 31.5497,
      longitude: 74.3436,
    });
  });

  it('accepts boundary values (-90/90, -180/180)', () => {
    expect(pipe.transform({ latitude: -90, longitude: 180 })).toEqual({
      latitude: -90,
      longitude: 180,
    });
  });

  it('rejects out-of-range latitude', () => {
    expect(() =>
      pipe.transform({ latitude: 95, longitude: 74 }),
    ).toThrow(BadRequestException);
  });

  it('rejects NaN values', () => {
    expect(() =>
      pipe.transform({ latitude: Number.NaN, longitude: 74 }),
    ).toThrow(BadRequestException);
  });
});
