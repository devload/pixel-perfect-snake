// 스케일링 및 유틸리티 함수

export interface ScaleResult {
  scale: number;
  offsetX: number;
  offsetY: number;
  scaledWidth: number;
  scaledHeight: number;
}

// 정수배 스케일 계산
export function calculateIntegerScale(
  viewportWidth: number,
  viewportHeight: number,
  baseWidth: number,
  baseHeight: number
): ScaleResult {
  // 최대 정수배 스케일 계산
  const scaleX = Math.floor(viewportWidth / baseWidth);
  const scaleY = Math.floor(viewportHeight / baseHeight);
  const scale = Math.max(1, Math.min(scaleX, scaleY));

  const scaledWidth = baseWidth * scale;
  const scaledHeight = baseHeight * scale;

  // 중앙 정렬을 위한 오프셋
  const offsetX = Math.floor((viewportWidth - scaledWidth) / 2);
  const offsetY = Math.floor((viewportHeight - scaledHeight) / 2);

  return {
    scale,
    offsetX,
    offsetY,
    scaledWidth,
    scaledHeight
  };
}