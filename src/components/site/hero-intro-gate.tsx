export const INTRO_KEY = "rs_intro";

/**
 * Se renderiza en el servidor antes de la portada. Decide antes de pintar si se muestra la entrada:
 * solo en la primera visita de la sesión y nunca con "reducir movimiento". Si el JS no carga,
 * la entrada se retira sola a los 6 s.
 */
export function HeroIntroGate() {
  const js = `try{if(sessionStorage.getItem('${INTRO_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='done'}catch(e){document.documentElement.dataset.intro='done'}`;
  const css = `html[data-intro=done] .rs-intro{display:none}.rs-intro{animation:rs-intro-failsafe .4s 6s forwards}@keyframes rs-intro-failsafe{to{opacity:0;visibility:hidden}}`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script dangerouslySetInnerHTML={{ __html: js }} />
    </>
  );
}
