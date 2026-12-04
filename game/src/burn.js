export const duration = 3;

export function beginBurn(run, quote) {
  run.flight = { quote, time: 0, drift: 0, centred: 0, thrust: false };
  run.view = 'burn';
}

export function steerBurn(flight, dt, thrust) {
  const step = Math.min(dt, duration - flight.time);
  flight.time += step;
  flight.thrust = thrust;
  flight.drift += (thrust ? -0.83 : 0.72) * step;
  if (Math.abs(flight.drift) <= 0.2) flight.centred += step;
  return flight.time >= duration;
}

export function burnResult(flight) {
  const ratio = flight.centred / duration;
  const clean = ratio >= 0.9;
  const parking = ratio < 0.65;
  const { base, minimum, maximum } = flight.quote;
  return { cost: clean ? minimum : parking ? maximum : base, parking, clean };
}
