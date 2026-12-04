export const capacity = 6;
export const charterGear = 5;
export const slots = run => charterGear + run.hold.length;
export const holdValue = run => run.hold.reduce((total, item) => total + item.value, 0);

export function loadPod(run) {
  run.fuel += 8;
  run.hold.push({ id: 'pod', name: 'Fuel pod', value: 0 });
}

export function jettison(run, id) {
  const index = run.hold.findIndex(item => item.id === id && item.value > 0);
  if (index < 0) return false;
  run.hold.splice(index, 1);
  return true;
}
