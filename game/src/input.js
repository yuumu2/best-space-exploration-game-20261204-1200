export function connectInput(controls, dispatch, current) {
  let thrust = false;
  let signature = '';
  window.addEventListener('keydown', event => {
    const run = current();
    if (event.code === 'Space' && run.flight) {
      event.preventDefault();
      thrust = true;
    } else if (!event.repeat && event.code === 'Escape') {
      dispatch('chart');
    } else if (!event.repeat && event.code === 'KeyL') {
      dispatch('log');
    }
  });
  window.addEventListener('keyup', event => {
    if (event.code === 'Space') thrust = false;
  });
  window.addEventListener('blur', () => { thrust = false; });

  return {
    thrust: () => thrust,
    show(targets) {
      const key = JSON.stringify(targets);
      if (key === signature) return;
      signature = key;
      controls.replaceChildren(...targets.map(target => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', target.text);
        Object.assign(button.style, {
          left: target.x/768*100+'%', top: target.y/480*100+'%',
          width: target.w/768*100+'%', height: target.h/480*100+'%',
        });
        button.addEventListener('click', () => dispatch(target.action, target.value));
        return button;
      }));
    },
  };
}
