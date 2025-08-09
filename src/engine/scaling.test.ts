import { describe, it, expect } from 'vitest';
import { calculateIntegerScale } from './utils';

describe('calculateIntegerScale', () => {
  it('정확한 배수일 때 올바른 스케일을 반환해야 함', () => {
    const result = calculateIntegerScale(1280, 960, 640, 480);
    
    expect(result.scale).toBe(2);
    expect(result.scaledWidth).toBe(1280);
    expect(result.scaledHeight).toBe(960);
    expect(result.offsetX).toBe(0);
    expect(result.offsetY).toBe(0);
  });

  it('뷰포트가 작을 때 스케일 1을 반환해야 함', () => {
    const result = calculateIntegerScale(320, 240, 640, 480);
    
    expect(result.scale).toBe(1);
    expect(result.scaledWidth).toBe(640);
    expect(result.scaledHeight).toBe(480);
  });

  it('비정확한 배수일 때 가장 큰 정수배를 반환해야 함', () => {
    const result = calculateIntegerScale(1000, 700, 640, 480);
    
    expect(result.scale).toBe(1);
    expect(result.scaledWidth).toBe(640);
    expect(result.scaledHeight).toBe(480);
  });

  it('큰 뷰포트에서 올바른 스케일과 중앙 정렬 오프셋을 계산해야 함', () => {
    const result = calculateIntegerScale(2000, 1500, 640, 480);
    
    expect(result.scale).toBe(3);
    expect(result.scaledWidth).toBe(1920);
    expect(result.scaledHeight).toBe(1440);
    expect(result.offsetX).toBe(40); // (2000 - 1920) / 2
    expect(result.offsetY).toBe(30); // (1500 - 1440) / 2
  });

  it('가로/세로 비율이 다를 때 작은 스케일을 선택해야 함', () => {
    // 가로는 3배 가능하지만 세로는 2배만 가능
    const result = calculateIntegerScale(2000, 1000, 640, 480);
    
    expect(result.scale).toBe(2);
    expect(result.scaledWidth).toBe(1280);
    expect(result.scaledHeight).toBe(960);
  });

  it('매우 작은 뷰포트에서도 최소 스케일 1을 유지해야 함', () => {
    const result = calculateIntegerScale(100, 100, 640, 480);
    
    expect(result.scale).toBe(1);
    expect(result.scaledWidth).toBe(640);
    expect(result.scaledHeight).toBe(480);
    // 음수 오프셋이 나올 수 있음 (뷰포트보다 콘텐츠가 큼)
    expect(result.offsetX).toBe(-270);
    expect(result.offsetY).toBe(-190);
  });

  it('정사각형 뷰포트에서 직사각형 콘텐츠를 올바르게 처리해야 함', () => {
    const result = calculateIntegerScale(1000, 1000, 640, 480);
    
    expect(result.scale).toBe(1);
    expect(result.offsetX).toBe(180); // (1000 - 640) / 2
    expect(result.offsetY).toBe(260); // (1000 - 480) / 2
  });
});