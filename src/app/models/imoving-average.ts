export interface IMovingAverage {
  length: number;
  type: `${'E' | 'S'}MA`;
  value: number;
}
