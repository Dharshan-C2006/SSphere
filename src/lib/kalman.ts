
/**
 * Simple Kalman Filter for 1D smoothing
 */
export class KalmanFilter {
  private q: number; // process noise
  private r: number; // measurement noise
  private x: number; // current estimate
  private p: number; // error covariance
  private k: number; // kalman gain

  constructor(q: number = 0.001, r: number = 0.04, initialValue: number = 0) {
    this.q = q;
    this.r = r;
    this.x = initialValue;
    this.p = 1.0;
    this.k = 0;
  }

  filter(z: number): number {
    // Prediction
    this.p = this.p + this.q;

    // Update
    this.k = this.p / (this.p + this.r);
    this.x = this.x + this.k * (z - this.x);
    this.p = (1 - this.k) * this.p;

    return this.x;
  }

  getCurrent(): number {
    return this.x;
  }

  setInitial(val: number) {
    this.x = val;
  }
}
