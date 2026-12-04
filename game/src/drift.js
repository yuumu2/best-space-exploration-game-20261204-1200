// Survey clocks advance the leading edge one lane every two sols.
export function front(sol) {
  return sol < 2 ? -1 : Math.floor((sol - 2) / 2);
}

export function inBand(lane, sol) {
  const edge = front(sol);
  return lane <= edge && lane > edge - 3;
}

export function closesIn(lane, sol) {
  return 2 + lane * 2 - sol;
}
