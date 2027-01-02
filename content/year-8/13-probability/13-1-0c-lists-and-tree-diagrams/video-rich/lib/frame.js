// One frame of the lesson at global time t: the scene's picture, a short dip to navy between
// scenes, and the caption (the narrator's words). A scene that plays in the story's own place
// says so with `place(t, S)`; the place is one still picture (lib/place.js) behind the drawing.
(() => {
  const v = document.getElementById('v'),
    cap = document.getElementById('capt'),
    band = document.getElementById('cap'),
    place = document.getElementById('place');
  place.src = window.PLACE;
  window.__scenes = Lesson.durations();
  window.__setTime = (t) => {
    const { s, t: lt } = Lesson.at(t);
    const dip = Math.max(1 - lt / 0.4, (lt - (s.dur - 0.3)) / 0.3, 0);
    place.style.visibility = s.place && s.place(lt, s.S) ? 'visible' : 'hidden';
    v.innerHTML =
      Sc.defs +
      s.draw(lt, s.S) +
      (dip > 0
        ? `<rect width="1920" height="1080" fill="#0F2542" opacity="${Math.min(1, dip).toFixed(3)}"/>`
        : '');
    const text = Lesson.caption(s, lt);
    cap.textContent = text;
    band.style.opacity = text ? 1 : 0;
    return true;
  };
  Promise.all([
    document.fonts.load('600 40px Jost'),
    document.fonts.load('500 40px Inter'),
    place.decode(),
  ]).then(() => {
    window.__setTime(0);
    window.__ready = true;
  });
})();
