for (const stage of document.querySelectorAll('.stage')) {
  const modes = stage.querySelector('.modes');
  const buttons = [...modes.querySelectorAll('button')];
  const images = [...stage.querySelectorAll('img')];
  const motion = stage.querySelector('.motion');
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const img of images) img.dataset.still = img.getAttribute('src');
  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      const img = images[i];
      img.hidden = i !== index;
      if (motion) img.src = playing && i === index ? img.dataset.animation : img.dataset.still;
    });
    if (motion) motion.textContent = playing ? '暂停动画' : '播放动画';
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  if (motion) {
    motion.hidden = false;
    motion.addEventListener('click', () => {
      playing = !playing;
      show(images.findIndex(img => !img.hidden));
    });
  }
  modes.hidden = false;
  show(0);
}
