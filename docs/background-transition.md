# The background: orange, black, blue

Modelled on https://www.vivo.com/en/originos, inspected in December 2026 at 1440 x 860.
Nothing from that site (code, film, images) is used here.

## What OriginOS does (read from its page, styles and script)

There is no colour tween. Two separate mechanisms meet in black.

**Orange to black.** The first screen is a film on black, held in place by GSAP ScrollTrigger
(`pin`, `scrub: 0.8`) until the next heading reaches the middle of the screen, about 0.75 screens.

| Layer | Change | When |
| --- | --- | --- |
| Film | `blur(0 to 18rpx)`, `scale(1 to 1.1)`, `power1.out` | first 35% of the hold |
| Veil over the film | black at 20%, opacity 0 to 1, `power1.out` | first 35% |
| Logo and tagline | move up 0.75 screens, fade out | 100%, fade in the first 40% |
| Bottom mask | black gradient, always there | static |

The next section has no background, so its heading rides over the held film. A gradient of
240rpx then closes to black. The measured average colour goes 78,55,50 at the top to 42,23,18 after 0.4 screens.

**Black to blue.** Behind the next sections lie five blurred ellipses: two `#132368`, two `#3e8cd5`, one black
in the middle. The layer is masked to black over 160rpx at both ends. The blue arrives because it scrolls
into view, first from the right, then from the left. The ellipses also drift by themselves (7 to 12 s,
`ease-in-out`, alternating), and only while on screen.

Everything follows scroll position, so scrolling up reverses it. `rpx` is 1/1920 of the width.
Below 980px OriginOS turns the blue lights off, and the film is neither held nor blurred.

## What this site does

- `ui/Light.tsx`, `dawn`: adds the orange and violet atmosphere to the first screen's light.
- `home/HeroSky.tsx`: softens, enlarges and veils it over the same distance, with the same curve and
  catch-up time. The softening happens in the shader, because a CSS blur over a moving picture dropped frames.
- `ui/Sky.tsx`: the blue lights behind Selected work and All projects. Same colours, sizes, tilt, spacing
  and drift, repeated down the page because these sections are longer. Drawn in WebGL with a little
  noise, so dark blues do not show bands.

Differences: phones get the blue too, and the film is replaced by our own drawing.
