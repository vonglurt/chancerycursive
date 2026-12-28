# The signs of astronomy, geometry and physics, stroke by stroke

![The signs in Chancery Cursive, solid and inline.](images/new-symbols.png)

These 33 signs were added for the [great works of physics and astronomy](WORKSHEETS.md#the-great-works). Each one is made with the strokes of the hand, by a broad nib held at 45°. Its recipe is in `js/letters.js`; the fonts and the worksheets are drawn from it.

**How to read the numbers.** Lengths are in nib widths. A point is (across, up): across from the left of the sign, up from the baseline. Small letters are 5 high, tall ones reach 9, and tails go down to −4. The bold number is the stroke, from the kit's chart of 14.

**The one circle.** Every circle is two pulls from the top: the left bowl (**1**), then the right bowl (**5**), meeting at the bottom. With the nib at 45°, it is thick at the lower left and upper right, and thin at the upper left and lower right.

**The straight edges.** Pull them downward. A level edge is a flat top (**2**), an upright is a straight stem (**9**), an edge falling to the left is pulled like the start of a bowl (**1**), and an edge falling to the right is a diagonal (**12**).

## The sky

| Sign | Name | Type | How it is built |
| :---: | :--- | :--- | :--- |
| ☉ | Sun | `\sun` | A circle, center (3.1, 3.0), radius 2.65. One touch of the nib at its center. |
| ☽ | First quarter moon | `\moon` | Two right curves (**5**) from (0.7, 6.0) to (0.7, 0.2). The outer one reaches 4.6 across, the inner one 2.6. |
| ☾ | Last quarter moon | `\lastmoon` | The same, turned around: two left curves (**1**) from (4.4, 6.0) to (4.4, 0.2). |
| ☿ | Mercury | `\mercury` | A cup (**3**) from 7.6 high, resting on a circle of radius 1.8 at (2.8, 3.6). Below it a stem to −1.6, crossed at 0.1. |
| ♀ | Venus | `\venus` | A circle of radius 2.2 at (2.8, 4.6). A stem from 2.4 down to −1.6, crossed at 0.3. |
| ♁ | Earth | `\terra` | Venus turned over: a stem from 8.4 to 4.5, crossed at 6.5, on a circle of radius 2.2 at (2.8, 2.3). |
| ♂ | Mars | `\mars` | A circle of radius 2.2 at (2.7, 2.4). A shaft from (6.0, 6.5) down to it, then the two short edges of the arrowhead. |
| ♃ | Jupiter | `\jupiter` | A right curve (**5**) from (0.7, 6.2), over and down to (0.5, 1.4). A level bar at 1.4. A stem at 4.3 from 7.2 to −1.4. |
| ♄ | Saturn | `\saturn` | A stem at 1.7 from 8.3 to 0.4, crossed at 6.9. An arch (**11**) springs from it at 3.4 and ends in a small tail. |
| ☄ | Comet | `\comet` | A head: a circle of radius 1.4 at (1.8, 1.8). A tail: three edges pulled down into it. |
| ☆ | Star | `\star` | Five points on a circle of radius 4.6, one every 72°, the first at the top. Five straight pulls, each joining a point to the second one along. |
| ☌ | Conjunction | `\conjunction` | A circle of radius 2.0 at (2.5, 2.2), and an edge pulled down into it from (5.9, 6.6). |
| ☍ | Opposition | `\opposition` | Two circles of radius 1.35, at (1.7, 1.5) and (5.6, 5.7), and the edge that joins them. |
| ☊ | Ascending node | `\ascnode` | Two curves from the top at (3.2, 6.8), left and right, each ending at a circle of radius 0.95. |
| Orbit | Orbit | `\orbit` | An oval 10.4 wide and 6.4 high, in two bowls. The sun is a small circle left of the middle, at (2.9, 3.0). The planet is a smaller one on the path, at (9.4, 5.2). |

## Kepler's five solids

Each solid is its corners, joined by straight pulls. The first three are seen a little from above, the last two square on.

| Solid | Type | How it is built |
| :--- | :--- | :--- |
| Tetrahedron | `\tetrahedron` | Four corners: (3.4, 7.6) on top, (0.4, 1.7), (4.4, 0) and (6.8, 2.6) below. The five edges in sight. |
| Cube | `\cube` | A square 4.4 wide and 4.6 high, and the same square moved 2 across and 2 up. The nine edges in sight. |
| Octahedron | `\octahedron` | A top corner (3.9, 8.4), a bottom corner (3.9, −1.6), and three corners between them. The eight edges in sight. |
| Dodecahedron | `\dodecahedron` | Ten points on a circle of radius 5.2, one every 36°. Inside, a pentagon of radius 2.9. Five short edges join them. |
| Icosahedron | `\icosahedron` | A hexagon of radius 6.6. Inside, a triangle of radius 3.4. Each of its corners has three edges out to the hexagon. |

The solids and the orbit have no code in Unicode, so they use private ones (U+E020 to U+E025) and show only in these fonts.

## Geometry, music and quanta

| Sign | Name | Type | How it is built |
| :---: | :--- | :--- | :--- |
| △ | Triangle | `\triangle` | Corners (3.1, 5.6), (0.4, 0.4) and (5.8, 0.4): the left side, the right side, then the base. |
| ○ | Circle | `\circle` | A circle, center (3.0, 2.6), radius 2.4. |
| ∟ | Right angle | `\rightangle` | A stem from 4.65 to 0.4, then a level edge 3.4 long from its foot. |
| ∡ | Measured angle | `\measuredangle` | A slope and a level edge from one corner, and a right curve (**5**) across them. |
| ⌒ | Arc | `\arc` | One arch (**6**) from (0.4, 1.6) to (5.8, 1.6), rising to 3.85. |
| ∶ ∷ | Is to; as | `\ratio` `\as` | Two touches of the nib, at 1.2 and 4.0; and the same again beside them. |
| ⟂ | At right angles to | `\perpto` | A stem standing on a level edge. |
| ℏ ħ | Reduced Planck constant | `\hbar` `\hstroke` | The letter h, with a short edge pulled down to the left through its stem. |
| ℓ | Length | `\ell` | One tall loop: up from the left, over at the top, and down to an exit. |
| ♭ | Flat | `\flat` | A stem from 8.4 to 0.5, and a small bowl (**5**) back to its foot. |
| ♯ | Sharp | `\sharp` | Two stems, and two level edges across them that rise by 0.7. |
