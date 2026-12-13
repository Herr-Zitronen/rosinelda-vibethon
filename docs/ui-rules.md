# Anti-slop UI rules (Impeccable craft-floor + typeset/layout/animate/quieter, taste-skill cards/copy-tells, Vercel Web Interface Guidelines)
Format: Avoid X -> Do Y.  [grep: ...] = ripgrep hint over src/. A match is a candidate, not proof; judge in context.
The brief/brand wins: a rule can be overridden only by a deliberate, stated brand choice (Rosinelda's cut-out/drip identity is one).

## Buttons & CTAs
- Avoid every button the same size/weight/pill -> One primary per view; secondary = outline/text; tertiary = link. [grep: `rounded-full.*px-` count per page]
- Avoid shadow-lg/xl + gradient on buttons -> Flat fill or full border; shadow only with offset + soft blur. [grep: `bg-gradient-to-.*shadow-(lg|xl|2xl)`]
- Avoid vague labels ("Continuar", "Enviar", "OK", "Aceptar", "Ver más") -> Verb + object ("Pedir por WhatsApp", "Guardar sabor"). Destructive: name the object on the button. [grep: `>(Continuar|Enviar|Aceptar|OK|Submit)<`]
- Avoid trailing arrow glyph after every link/CTA (->, ›, →) -> Arrow only where direction matters, never on all links. [grep: `→|›|&rarr;`]
- Avoid hero = centered H1 + subtitle + two buttons -> One dominant CTA, secondary as text link; composition built around the product visual.
- Avoid hover that moves the element itself (flicker at edges) -> Hovered box stays still; child/inner surface translates/scales. Hover/active/focus must raise contrast. [grep: `hover:-translate|hover:scale`]
- Avoid `outline-none` without replacement -> `focus-visible:ring-*`. Never `:focus` ring on click. [grep: `outline-none(?!.*focus-visible)`]
- Avoid `<div onClick>`/`<span onClick>` -> `<button>` for actions, `<a>/<Link>` for navigation. [grep: `<(div|span)[^>]*onClick`]
- Avoid disabled-until-valid submit with no reason -> Keep enabled until request starts; spinner "Guardando…" during request.
- Avoid touch targets < 44px; add `touch-action: manipulation`. [grep: `\bh-(6|7|8)\b.*(button|Button)`]

## Labels / eyebrows / badges
- Avoid kicker/eyebrow above every heading (small uppercase tracking-wide) -> DELETE it (Impeccable: ban). Keep only where it carries real info (category, status). [grep: `uppercase.*tracking-(wide|wider|widest)|tracking-\[0\.\d+em\].*uppercase`]
- Avoid section numbers "01 / 02 / 03" -> only if sequence is real information. [grep: `>\s*0[1-9]\s*<|\b0[1-9]\s*/\s*0[1-9]`]
- Avoid pill badges as decoration ("Nuevo", "Popular", "✨ ...") on every card -> Badge only when state matters (agotado, promo vigente), max 1 per card. [grep: `rounded-full.*(text-xs|text-\[1[01]px\])`]
- Avoid monospace small caps labels as "technical costume" -> mono only for code/data/prices columns. [grep: `font-mono`]
- Avoid small gray labels as the only hierarchy -> Size + weight + tone steps, not just muted text. Muted small text = labels only; card body text full ink.

## Typography scale & rhythm
- Avoid Inter/Roboto/Arial/system as display voice; also reflex faces (Fraunces, Playfair, Space Grotesk, DM Sans, Outfit, Plus Jakarta, Instrument Sans) -> a chosen, self-hosted face with a reason (next/font). [grep: `Inter|Roboto|Space_Grotesk|DM_Sans|Outfit|Playfair|Fraunces|Plus_Jakarta`]
- Avoid text-sm/xs for body -> body >= 16px (1rem), prose measure 45-75ch (`max-w-[65ch]`, `max-w-prose`). [grep: `text-(xs|sm)` in paragraphs]
- Avoid arbitrary sizes sprinkled (`text-[13px]`, `text-[17px]`) -> a named role scale (display/title/body/label) reused identically everywhere. [grep: `text-\[\d+px\]` count]
- Avoid headline wraps with orphans -> `text-wrap: balance` (`text-balance`) on headings, `text-pretty` on body. [grep: absence of `text-balance`]
- Avoid display > 6rem and tracking tighter than -0.04em -> clamp() display, `tracking-tight` max. [grep: `tracking-(tighter)|text-\[?(7|8|9)xl`]
- Avoid gradient text -> weight or size for emphasis. [grep: `bg-clip-text|text-transparent`]
- Avoid 3+ weights/fonts without roles; avoid font-black everywhere -> <=2 families, each with a role; weights 400/500/700 steps clearly apart.
- Avoid `...` and straight quotes in UI -> `…` and curly quotes; loading text ends in `…`; `tabular-nums` on prices/qty. [grep: `\.\.\.</|Cargando\.\.\.`; missing `tabular-nums` near `\$`]
- Avoid double paragraph marking (space + indent) -> one rhythm.

## Spacing, layout, framing
- Avoid one spacing value repeated everywhere (equal weight) -> tight inside groups, generous between sections; more space ABOVE a heading than below. [grep: `gap-4|py-16` monotony; `space-y-\d` uniform]
- Avoid off-scale values (`mt-[13px]`, `p-[22px]`) -> 4px-base scale tokens. [grep: `\b(m|p|gap|space)[trblxy]?-\[\d+px\]`]
- Avoid identical icon+heading+text 3-up card grid as page structure -> vary topology to content: list, split, bento with size hierarchy, one row only if items are truly equal. [grep: `grid-cols-3` with `Card`]
- Avoid hero-metric template (big number + tiny label + 3 stats) -> put each number in the sentence it proves; only real facts. [grep: `text-(4|5|6)xl.*font-(bold|black)` near `text-sm`]
- Avoid everything centered (`text-center` on every section) -> left-align reading text; center only short display blocks. [grep: `text-center` count]
- Avoid cards/sections that don't share edges -> text edge = panel edge = grid column; titles level across a row; one height per row.
- Avoid unequal outer margins / bleed jitter -> same horizontal gutter token on every section (container component). Check 360/768/1280 px, no horizontal scroll.
- Avoid modal for tasks that need neither interruption nor focus trap -> inline/sheet/popover.
- Avoid unframed overflow: flex text children need `min-w-0`; `truncate`/`line-clamp` on user content. [grep: `flex` children w/o `min-w-0`]

## Cards & surfaces
- Avoid `rounded-2xl`/`rounded-3xl` + border + shadow-md on every box -> one radius token per level; nested radius = outer - padding; flat cards with 1px hairline (ink 8-14%) or tint, no rest shadow. [grep: `rounded-(2|3)xl.*shadow|shadow-(md|lg|xl)`]
- Avoid cards inside cards (always wrong) -> card > panel(picture) > fragment, two levels max.
- Avoid left-border accent bar on rounded boxes (`border-l-4`, inset shadow, ::before bar) -> full border, tint, or leading icon. [grep: `border-l-\d|border-l-\[`]
- Avoid glassmorphism/backdrop-blur as decoration; avoid glow halos (zero-offset colored shadow) -> real offset shadow with soft blur or none. [grep: `backdrop-blur|shadow-\[0_0_|blur-(2|3)xl`]
- Avoid hard offset shadows (`4px 4px 0`) unless brand is neobrutalist. [grep: `shadow-\[\d+px_\d+px_0`]
- Avoid sparkline/progress-ring/soft rounded rectangles standing in for real content -> real product image/data or nothing.
- Avoid card padding < 24px; text hugging edges. [grep: `\bp-(2|3|4)\b` on cards]
- Avoid every card tilting/lifting/animating -> only linked cards lift 2px on hover; unlinked stay still.

## Color & contrast
- Avoid gray text on colored surfaces -> tint secondary text from that hue. Body/placeholder >= 4.5:1, large >= 3:1. [grep: `text-(gray|slate|zinc|neutral)-(400|500)`]
- Avoid purple/indigo-to-blue gradients, cream+serif+terracotta, or near-black+neon-glow defaults -> a palette with a stated reason (brand: Rosinelda colors). [grep: `from-(purple|indigo|violet)|to-(blue|pink)-\d`]
- Avoid decorative gradient washes behind sections -> flat color fields at page scale; color commits to regions, not scattered accents.
- Avoid pure #000/#fff and untinted neutrals -> neutrals tinted toward brand hue. [grep: `#000\b|#fff\b|bg-black|bg-white`]
- Avoid dark/light picked by category -> pick from the real use scene. Dark: `color-scheme: dark`, meta theme-color matches bg.
- Avoid color as the only state signal -> pair with icon/text.

## Icons
- Avoid emoji or unicode glyphs as icons (✨🔥🍦★→) -> one real icon library (lucide) or authored SVG, one stroke width/size scale. [grep: `[\u{1F300}-\u{1FAFF}☀-➿]` via `rg -P`]
- Avoid mixed icon families/strokes/sizes -> single set; sizes from 16/20/24 only. [grep: `from "(react-icons|@heroicons|lucide-react)"` more than one]
- Avoid icon in colored rounded square atop every card -> icon only if it aids scan; no tile wrapper by reflex.
- Icon-only button needs `aria-label`; decorative icon `aria-hidden="true"`. [grep: `<(Button|button)[^>]*>\s*<\w+Icon`]

## Motion & interaction
- Avoid identical fade-up on every section -> ONE authored moment per view; hero entrance + 1-2 dealt moments. [grep: `whileInView|fade-up|animate-in` count]
- Avoid `transition: all`/`transition-all` -> list properties. [grep: `transition-all|transition: all`]
- Avoid bounce/elastic/spring overshoot by reflex -> ease-out expo/quart `cubic-bezier(0.16,1,0.3,1)`; exit faster than enter; feedback < 200ms. [grep: `ease-in-out|bounce|elastic`]
- Avoid animating width/height/top/left/margin -> transform/opacity (+ clip-path, blur when smooth); `will-change` only while animating.
- Avoid hiding content until JS runs -> visible by default; reveal enhances. Gate with `prefers-reduced-motion` (CSS + GSAP matchMedia + Lenis off). [grep: absence of `prefers-reduced-motion`]
- Avoid autoplay > 5s w/o pause; avoid scroll-jacking that traps users -> keyboard/gesture alternatives for drag/swipe.
- Avoid correct-by-eye easing mismatch between components -> shared duration/ease tokens.

## Copywriting tone (Spanish UI)
- Avoid AI vocabulary: "descubre", "eleva", "desbloquea", "sumérgete", "experiencia única", "viaje", "sin igual", "a tu alcance", "transforma tu...", "en el corazón de", "más que un X, es un Y" -> concrete facts: sabor, ingrediente, precio, horario, barrio. [grep -i: `descubre|eleva|desbloquea|sumérgete|experiencia (única|inolvidable)|sin igual|a tu alcance|más que (un|una)`]
- Avoid "X. Y." two-fragment headings and "Cuatro sabores, cuatro historias" number-pairs -> name the thing + plain claim.
- Avoid em dashes everywhere, exclamation marks, emoji bullets. [grep: `—|!<|!\s*</`]
- Avoid invented specifics (fake stats, "+10.000 clientes", testimonials) -> only data the brief/DB gives.
- Avoid stat strip under hero -> facts inside sentences, or real hours/prices.
- Avoid labels/buttons in English/Title Case on Spanish UI -> sentence case Spanish (Vercel's Title Case rule is English-only). Voseo/tuteo consistent.
- Errors name problem + recovery ("No pudimos guardar. Reintenta."); empty states say what to do next. Active voice, second person, numerals for counts.
- Alt text real and specific; `alt=""` only for decoration.

## Forms
- Avoid placeholder as label -> visible `<label htmlFor>`; placeholder = example ending `…`. [grep: `placeholder=` without `<label`]
- Avoid missing `type`/`inputMode`/`autoComplete`/`name` -> email/tel/number types with inputmode, autocomplete tokens, no paste-blocking. [grep: `<input(?![^>]*type=)`; `onPaste`]
- Avoid errors only in toast/red border -> inline message next to field, `aria-live="polite"`, focus first error on submit.
- Avoid spellcheck on emails/codes -> `spellCheck={false}`; avoid `autoFocus` on mobile.
- Avoid immediate destructive actions -> confirm naming the object, or undo window.
- Avoid number inputs for phone/codes; avoid hardcoded dates/currency -> `Intl.NumberFormat('es-…')`, `Intl.DateTimeFormat`. [grep: `toFixed\(2\)|\$\{.*\}\s*(Bs|\$)`]
- Avoid `<img>` without width/height (CLS), missing `loading="lazy"` below fold, hero without `fetchPriority`/`priority`. [grep: `<img(?![^>]*width)`]

## Self-check order (cheap -> costly)
1. Run the greps above per page. 2. Screenshot 360/768/1280, check edges/rhythm/contrast. 3. Read copy aloud: any sentence that fits any ice-cream shop is slop. 4. Keyboard-tab the page; reduced-motion on.
