/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: signs from the great works of physics and astronomy.

   The five works, and their order, are those of "On the Shoulders of Giants: The Great Works of Physics and Astronomy",
   edited with commentary by Stephen Hawking (Running Press, 2002). Nothing here is taken from the commentary. The quotes are
   from translations in the public domain, in US spelling, with "..." where words are left out:
     Copernicus   the dedication of 1543, in Prefaces and Prologues to Famous Books (Harvard Classics 39, 1910)
     Galileo      Dialogues Concerning Two New Sciences, tr. Crew and de Salvio (1914)
     Kepler       Harmonies of the World, Book V, tr. C. G. Wallis (1939)
     Newton       The Mathematical Principles of Natural Philosophy, tr. Motte (1846 printing)
     Einstein     the papers of 1905, tr. Perrett and Jeffery (1923); Minkowski 1908 and Einstein 1916, tr. Saha and Bose (1920)
   The proofs and the take-home points are written for this kit, in today's symbols and SI units.

   Each entry: q(place, name, words, where)                      a quote
               p(place, name, sign, title, parts, where)         a proof or an argument, in 1, 2 or 3 parts of [heading, math]
               s(place, name, sign, title, parts, where)         take-home points, in 1, 2 or 3 parts of [heading, words]
   place is where it falls in the work, so the signs run in the order of the book. */
(function () {
  'use strict';
  const works = [
    { id: 'copernicus', by: 'Copernicus', year: '1543', sign: '☉', title: 'On the Revolutions of Heavenly Spheres', line: 'The sun takes the center, and the earth moves.' },
    { id: 'galileo', by: 'Galileo', year: '1638', sign: '⌒', title: 'Two New Sciences', line: 'Strength and motion, measured by experiment.' },
    { id: 'kepler', by: 'Kepler', year: '1619', sign: '\ue025', title: 'Harmonies of the World', line: 'The planets keep ratios, like music.' },
    { id: 'newton', by: 'Newton', year: '1687', sign: '☄', title: 'Principia', line: 'One force moves the apple and the moon.' },
    { id: 'einstein', by: 'Einstein', year: '1905–1917', sign: '★', title: 'The Principle of Relativity', line: 'Space and time are one, and matter bends them.' }
  ];
  works[4].sign = '☆';
  const all = { copernicus: [], galileo: [], kepler: [], newton: [], einstein: [] };
  let list;
  const q = (at, name, words, where) => list.push({ k: 'q', at: at, name: name, words: words, where: where });
  const p = (at, name, sign, title, parts, where) => list.push({ k: 'p', at: at, name: name, sign: sign, title: title, parts: parts, where: where });
  const s = (at, name, sign, title, parts, where) => list.push({ k: 's', at: at, name: name, sign: sign, title: title, parts: parts, where: where });
  const R = String.raw;

  /* ======================================== 1. Copernicus ======================================== */
  list = all.copernicus;
  const DED = 'Dedication to Pope Paul III';
  q(0.01, 'Contrary to common sense', 'Contrary to the accepted view of mathematicians, and well-nigh contrary to common sense ...', DED);
  q(0.02, 'Four times nine years', '... the book which had lain in my study not nine years merely, but already going on four times nine.', DED);
  q(0.03, 'The more absurd', '... the more absurd most men now thought this theory of mine concerning the motion of the Earth, the more admiration and gratitude it would command ...', DED);
  q(0.04, 'The mist cleared away', '... the mist of absurdity cleared away by most transparent proofs.', DED);
  q(0.05, 'The shape of the world', '... the main point, which is the shape of the world and the fixed symmetry of its parts.', DED);
  q(0.06, 'A monster rather than a man', '... a monster rather than a man would be formed from them.', DED);
  q(0.07, 'If the hypotheses were not false', '... if the hypotheses they assumed were not false, all that resulted therefrom would be verified indubitably.', DED);
  q(0.08, 'Rereading the philosophers', 'I undertook the task of rereading the books of all the philosophers I could get access to ...', DED);
  q(0.09, 'Philolaus the Pythagorean', 'Some maintain that the Earth is stationary, but Philolaus the Pythagorean says that it revolves in a circle about the fire of the ecliptic, like the sun and moon.', DED + ', quoting Plutarch');
  q(0.10, 'The mobility of the Earth', 'Taking this as a starting point, I began to consider the mobility of the Earth ...', DED);
  q(0.11, 'All sorts of little circles', '... the liberty had been granted to others before me to postulate all sorts of little circles for explaining the phenomena of the stars ...', DED);
  q(0.12, 'By many and long observations', '... I have found by many and long observations that ... their phenomena follow logically therefrom ...', DED);
  q(0.13, 'Nothing can be changed', '... in none of its parts can anything be changed without causing confusion in the other parts and in the whole universe.', DED);
  q(0.14, 'I do not avoid judgment', '... I do not avoid anyone’s judgment ...', DED);
  q(0.15, 'The bite of a sycophant', '... there is no remedy for the bite of a sycophant.', DED + ', citing a proverb');
  q(0.16, 'Mathematics for mathematicians', 'Mathematics are written for mathematicians ...', DED);
  p(0.17, 'Logic: a theory is tested', '☉', 'How a Theory Is Tested', [['The rule', 'H \\Rightarrow R\n\\neg R\n\\therefore \\neg H'], ['In words', '\\text{If the theory holds, so does the result.}\n\\text{The result fails.}\n\\therefore \\text{ the theory fails.}']], 'After the ' + DED);
  s(1.0, 'Take home: the sun at the center', '☉', 'The Sun at the Center', [['', 'The sun stands still. The earth is a planet. The turning sky is our own turning.']], 'After Book I');
  p(1.02, 'The earth is a sphere', '♁', 'The Earth Is a Sphere', [['The shadow', '☉ \\to ♁ \\to ☾\n\\text{In every eclipse, the edge}\n\\text{of the shadow is } ⌒'], ['The argument', '\\text{Only a sphere casts a round}\n\\text{shadow from every side.}\n\\therefore ♁ \\text{ is a sphere } \\qed']], 'After Book I, Chapter 2');
  p(1.05, 'Seen motion is relative', '☉', 'Seen Motion Is Relative', [['', '\\vec{v}_{\\text{seen}} = \\vec{v}_{\\text{object}} - \\vec{v}_{\\text{observer}}\n\\vec{v}_{\\text{object}} = 0 \\Rightarrow \\vec{v}_{\\text{seen}} = -\\vec{v}_{\\text{observer}}']], 'After Book I, Chapter 5');
  p(1.06, 'How far are the stars?', '☆', 'How Far Are the Stars?', [['The argument', 'p = \\frac{r}{d}\n\\text{No shift was seen: } p \\approx 0\n\\therefore d \\gg r'], ['The measure today', 'p = 0.77″\nr = 1.50 \\times 10^{11} \\text{ m}\nd = 4.0 \\times 10^{16} \\text{ m}']], 'After Book I, Chapter 6. Nearest star, Proxima Centauri');
  p(1.08, 'Why we are not flung off', '♁', 'Why We Are Not Flung Off', [['The spin', '\\omega = \\frac{2\\pi}{86164 \\text{ s}}\na = \\omega^{2} R\n= 0.034 \\text{ m/s}^{2}'], ['Against gravity', 'g = 9.8 \\text{ m/s}^{2}\n\\frac{a}{g} \\approx \\frac{1}{290}\n\\therefore \\text{ we stay } \\qed']], 'After Book I, Chapter 8. Values at the equator');
  p(1.10, 'The order of the planets', '☉', 'The Order of the Planets', [['Within', '☿ \\; 88 \\text{ d}, \\; 0.39 \\text{ au}\n♀ \\; 225 \\text{ d}, \\; 0.72 \\text{ au}'], ['Home', '♁\n365 \\text{ d}, \\; 1 \\text{ au}'], ['Beyond', '♂ \\; 687 \\text{ d}, \\; 1.52 \\text{ au}\n♃ \\; 11.9 \\text{ a}, \\; 5.20 \\text{ au}\n♄ \\; 29.5 \\text{ a}, \\; 9.58 \\text{ au}']], 'After Book I, Chapter 10. Modern values');
  s(1.105, 'Take home: the slower, the farther', '♄', 'The Slower, the Farther', [['', 'The longer a planet takes to go around, the farther it is from the sun.']], 'After Book I, Chapter 10');
  p(1.11, 'The three motions of the earth', '♁', 'The Three Motions of the Earth', [['Each day', '♁\n23 \\text{ h } 56 \\text{ min}\n465 \\text{ m/s}'], ['Each year', '☉\n365.26 \\text{ d}\n29.8 \\text{ km/s}'], ['Each age', '☆\n25\\,800 \\text{ a}\n50.3″ \\text{ per year}']], 'After Book I, Chapter 11. Spin, orbit and the slow turn of the axis; modern values');
  p(1.12, 'The chord and the sine', '○', 'The Chord and the Sine', [['Half a chord', '\\frac{c}{2} = R \\sin \\frac{\\theta}{2}'], ['A whole one', '\\therefore c = 2R \\sin \\frac{\\theta}{2}\n\\theta = 60\\degree \\Rightarrow c = R \\; \\qed']], 'After Book I, Chapter 12, on chords');
  s(3.0, 'Take home: the axis drifts', '☆', 'The Axis Drifts', [['', 'The earth leans, and the lean turns slowly. The pole star of today is not the pole star forever.']], 'After Book III');
  p(3.04, 'A straight line from two circles', '○', 'A Line from Two Circles', [['Two turns', '\\text{A circle of radius } r \\text{ rolls}\n\\text{inside one of radius } 2r.'], ['One line', 'x = r \\cos \\theta + r \\cos \\theta = 2r \\cos \\theta\ny = r \\sin \\theta - r \\sin \\theta = 0\n\\therefore \\text{ a straight line } \\qed']], 'After Book III, Chapter 4. Known earlier to Nasir al-Din al-Tusi');
  p(5.01, 'Year from conjunctions', '♂', 'The True Year of Mars', [['The race', '\\frac{1}{S} = \\frac{1}{E} - \\frac{1}{P}'], ['The count', 'E = 365.25 \\text{ d}\nS = 780 \\text{ d}'], ['The year', '\\frac{1}{P} = \\frac{1}{E} - \\frac{1}{S}\nP = 687 \\text{ d } \\qed']], 'After Book V. S: from one opposition to the next');
  p(5.02, 'Why Mars turns back', '♂', 'Why Mars Turns Back', [['Closer is faster', 'v = \\sqrt{\\frac{GM}{r}}\nr_{♁} < r_{♂}\n\\Rightarrow v_{♁} > v_{♂}'], ['At opposition', '\\dot{\\lambda} = \\frac{v_{♂} - v_{♁}}{r_{♂} - r_{♁}}'], ['We overtake', '\\dot{\\lambda} < 0\n\\therefore ♂ \\text{ seems to}\n\\text{turn back } \\qed']], 'After Book V. The speeds are explained by Newton');
  p(5.03, 'The distance of Venus', '♀', 'How Far Out Is Venus?', [['Farthest from the sun', '\\sin \\varepsilon = \\frac{r_{♀}}{r_{♁}}\n\\varepsilon = 46\\degree'], ['The distance', 'r_{♀} = \\sin 46\\degree\n= 0.72 \\text{ au } \\qed']], 'After Book V. The angle seen from the earth, for circular orbits');
  p(5.04, 'The distance of Mars', '♂', 'How Far Out Is Mars?', [['From ☍ to 90\\degree', 't = 106 \\text{ d}\n\\varphi = (0.986\\degree - 0.524\\degree) t\n= 49\\degree'], ['The distance', 'r_{♂} = \\frac{r_{♁}}{\\cos \\varphi}\n= 1.52 \\text{ au } \\qed']], 'After Book V. From opposition to quadrature, in degrees a day');
  s(5.05, 'Take home: one circle explains five', '☉', 'One Circle Explains Five', [['Before', 'Every planet needed a circle of its own to loop.'], ['After', 'The earth’s one yearly circle makes all five planets loop.']], 'After Book V');

  /* ======================================== 2. Galileo ======================================== */
  list = all.galileo;
  const D = ['', 'First Day', 'Second Day', 'Third Day', 'Fourth Day'];
  q(1.01, 'The arsenal of Venice', 'The constant activity which you Venetians display in your famous arsenal suggests to the studious mind a large field for investigation ...', D[1]);
  q(1.02, 'The larger the machine', '... the larger the machine, the greater its weakness.', D[1]);
  p(1.03, 'Why giants are weak', '△', 'Why Giants Are Weak', [['Strength', 'F \\propto L^{2}\n\\text{an area}'], ['Weight', 'W \\propto L^{3}\n\\text{a volume}'], ['Together', '\\frac{F}{W} \\propto \\frac{1}{L}\n\\text{Twice the size, half}\n\\text{the strength } \\qed']], 'After the First and Second Days');
  p(1.04, 'As many squares as numbers', '∞', 'As Many Squares as Numbers', [['A part', 'S = \\{1, 4, 9, 16, \\dots\\}\nS \\subset \\N, \\; S \\ne \\N'], ['Paired off', 'n \\mapsto n^{2}\n1 \\to 1, \\; 2 \\to 4\n3 \\to 9, \\; 4 \\to 16'], ['The surprise', '|S| = |\\N|\n\\text{The part equals}\n\\text{the whole } \\qed']], 'After the First Day');
  q(1.05, 'As many squares as there are numbers', '... there are as many squares as there are numbers because they are just as numerous as their roots ...', D[1]);
  q(1.06, 'Equal, greater and less', '... the attributes “equal,” “greater,” and “less,” are not applicable to infinite, but only to finite, quantities.', D[1]);
  q(1.07, 'Extraordinarily rapid', '... if not instantaneous it is extraordinarily rapid ...', D[1] + ', on light');
  p(1.08, 'Lanterns and light', '☆', 'Two Lanterns, One Mile', [['The test', 'd = 1.6 \\text{ km}\nt = \\frac{2d}{c}'], ['The trouble', 't = 1.1 \\times 10^{-5} \\text{ s}\n\\text{Far too quick for a hand.}']], 'After the First Day. The speed is today’s: c = 299 792 458 m/s');
  q(1.09, 'I doubt that Aristotle ever tested', 'I greatly doubt that Aristotle ever tested by experiment whether it be true that two stones, one weighing ten times as much as the other ... would so differ in speed ...', D[1]);
  p(1.10, 'Heavy and light fall together', '↯', 'Heavy and Light Fall Together', [['Suppose', '\\text{Heavier falls faster:}\nM > m \\Rightarrow v_{M} > v_{m}'], ['Tie them', '\\text{The slow one drags:}\nv_{M+m} < v_{M}\n\\text{Yet it is heavier:}\nv_{M+m} > v_{M}'], ['Therefore', '↯\n\\therefore v_{M} = v_{m} \\; \\qed']], 'After the First Day');
  q(1.11, 'All bodies would fall with the same speed', '... in a medium totally devoid of resistance all bodies would fall with the same speed.', D[1]);
  p(1.12, 'Falling through a medium', '↓', 'Falling through a Medium', [['Weight less lift', 'a = g \\left( 1 - \\frac{\\rho_{m}}{\\rho_{b}} \\right)\n\\text{at the start of the fall}'], ['Take it away', '\\rho_{m} \\to 0\n\\Rightarrow a \\to g\n\\text{for every body } \\qed']], 'After the First Day. Buoyancy only: drag and the fluid carried along are left out');
  p(1.13, 'The pendulum', '⌒', 'The Pendulum', [['The pull', '\\ddot{\\theta} = -\\frac{g}{L} \\theta\n\\text{for a small swing}'], ['The beat', 'T = 2\\pi \\sqrt{\\frac{L}{g}}'], ['The rule', 'T \\propto \\sqrt{L}\n4L \\Rightarrow 2T\n9L \\Rightarrow 3T']], 'After the First Day');
  p(1.14, 'The octave on a string', '♯', 'The Octave on a String', [['The string', 'f = \\frac{1}{2L} \\sqrt{\\frac{T}{\\mu}}'], ['Up an octave', '\\frac{L}{2} \\Rightarrow 2f\n4T \\Rightarrow 2f\n\\frac{\\mu}{4} \\Rightarrow 2f']], 'After the First Day. T: the tension, in newtons');
  s(1.15, 'Take home: size is not free', '△', 'Size Is Not Free', [['Small', 'An ant can carry many ants.'], ['Large', 'A horse cannot carry one horse.']], 'After the First and Second Days');
  q(2.01, 'Geometry, the most powerful', '... geometry is the most powerful of all instruments for sharpening the wit and training the mind to think correctly ...', D[2]);
  p(2.02, 'The strength of a beam', '∟', 'The Strength of a Beam', [['The bending', 'M = FL\n\\sigma = \\frac{6M}{b d^{2}}'], ['The breaking load', 'F = \\frac{\\sigma b d^{2}}{6L}\n\\text{Set it on edge:}\n\\text{depth counts twice.}']], 'After the Second Day. Galileo had 2 where the modern 6 stands');
  q(2.03, 'A small dog could carry', '... a small dog could probably carry on his back two or three dogs of his own size; but I believe that a horse could not carry even one of his own size.', D[2]);
  q(2.04, 'The smaller the body', '... the smaller the body the greater its relative strength.', D[2]);
  q(2.05, 'Why whales live in water', 'We must therefore cease to wonder why these enormously large animals inhabit the water rather than the land ...', D[2]);
  p(2.06, 'The hanging chain', '∪', 'The Hanging Chain', [['The true curve', 'y = a \\cosh \\frac{x}{a}'], ['Nearly a parabola', 'y \\approx a + \\frac{x^{2}}{2a}\n\\text{when } x \\ll a']], 'After the Second and Fourth Days');
  q(3.00, 'A very new science', 'My purpose is to set forth a very new science dealing with a very ancient subject.', D[3]);
  q(3.01, 'My work is merely the beginning', '... my work is merely the beginning, ways and means by which other minds more acute than mine will explore its remote corners.', D[3]);
  q(3.02, 'Equal increments of speed', 'A motion is said to be uniformly accelerated, when starting from rest, it acquires, during equal time-intervals, equal increments of speed.', D[3]);
  p(3.03, 'Uniform acceleration, defined', '⇔', 'Uniform Acceleration', [['', '\\text{equal times} \\Rightarrow \\text{equal gains of speed}\n\\frac{dv}{dt} = a, \\quad v = at']], 'After the Third Day');
  p(3.04, 'The mean speed', '△', 'The Mean Speed', [['The area', 's = \\int_{0}^{t} a t \\, dt\n\\text{a triangle, } t \\text{ by } v'], ['Half a rectangle', 's = \\frac{1}{2} v t\n\\text{as if at half the}\n\\text{last speed } \\qed']], 'After the Third Day, Theorem I');
  p(3.05, 'The law of odd numbers', '↓', 'The Law of Odd Numbers', [['The fall', 's_{n} = \\frac{1}{2} g (n \\tau)^{2}'], ['Each step', 's_{n} - s_{n-1}\n= \\frac{1}{2} g \\tau^{2} (2n - 1)'], ['The pattern', '1 ∶ 3 ∶ 5 ∶ 7 ∶ 9\n\\text{the odd numbers } \\qed']], 'After the Third Day, Theorem II');
  q(3.06, 'A full hundred times', '... in such experiments, repeated a full hundred times, we always found that the spaces traversed were to each other as the squares of the times ...', D[3]);
  p(3.07, 'The inclined plane', '∠', 'The Inclined Plane', [['Down the slope', 'a = g \\sin \\theta\n\\ell = \\frac{h}{\\sin \\theta}'], ['At the foot', 'v^{2} = 2a\\ell = 2gh\n\\text{Only the height counts } \\qed']], 'After the Third Day. A block that slides without friction');
  p(3.08, 'The law of chords', '○', 'The Law of Chords', [['Any chord', '\\ell = 2R \\sin \\alpha\na = g \\sin \\alpha'], ['The same time', 't = \\sqrt{\\frac{2\\ell}{a}} = 2 \\sqrt{\\frac{R}{g}}\n\\text{with no } \\alpha \\text{ in it } \\qed']], 'After the Third Day, Theorem VI. Chords to the lowest point of a circle');
  q(3.09, 'Along a horizontal plane', '... along a horizontal plane the motion is uniform since here it experiences neither acceleration nor retardation ...', D[3]);
  s(3.10, 'Take home: ask how, then why', '↓', 'Ask How, Then Why', [['Measure', 'Roll the ball. Time it with water.'], ['Repeat', 'Do it a hundred times.'], ['Conclude', 'Distance goes as the square of the time.']], 'After the Third Day');
  q(4.01, 'This path is a parabola', '... missiles and projectiles describe a curved path of some sort; however no one has pointed out the fact that this path is a parabola.', D[3]);
  p(4.02, 'A thrown stone draws a parabola', '⌒', 'A Thrown Stone', [['Across', 'x = v t\n\\text{steady}'], ['Down', 'y = \\frac{1}{2} g t^{2}\n\\text{faster and faster}'], ['Together', 'y = \\frac{g}{2v^{2}} x^{2}\n\\text{a parabola } \\qed']], 'After the Fourth Day, Theorem I');
  p(4.03, 'Why 45 degrees goes farthest', '∡', 'Why 45\\degree Goes Farthest', [['The range', 'R = \\frac{v^{2} \\sin 2\\theta}{g}'], ['The greatest', '\\sin 2\\theta \\le 1\n2\\theta = 90\\degree\n\\therefore \\theta = 45\\degree \\; \\qed']], 'After the Fourth Day');
  p(4.04, 'Two angles, one range', '∡', 'Two Angles, One Range', [['The pair', '45\\degree + \\delta\n45\\degree - \\delta'], ['The same reach', '\\sin(90\\degree + 2\\delta)\n= \\sin(90\\degree - 2\\delta)\n\\therefore R_{+} = R_{-} \\; \\qed']], 'After the Fourth Day');
  q(4.05, 'The force of rigid demonstrations', 'The force of rigid demonstrations such as occur only in mathematics fills me with wonder and delight.', D[4]);
  q(4.06, 'To understand why', '... to understand why this happens far outweighs the mere information obtained by the testimony of others or even by repeated experiment.', D[4]);
  q(4.07, 'The knowledge of a single fact', 'The knowledge of a single fact acquired through a discovery of its causes prepares the mind to understand and ascertain other facts without need of recourse to experiment ...', D[4]);
  s(4.08, 'Take home: two motions at once', '⌒', 'Two Motions at Once', [['', 'A thrown stone falls as fast as a dropped one. Going sideways does not hold it up.']], 'After the Fourth Day');

  /* ======================================== 3. Kepler ======================================== */
  list = all.kepler;
  const PR = 'Book V, Proem', CH = n => 'Book V, Chapter ' + n;
  q(0.01, 'The best part of my life', '... I spent the best part of my life in astronomical speculations ...', PR);
  q(0.02, 'The full nature of harmony', '... I discovered among the celestial movements the full nature of harmony, in its due measure ...', PR);
  q(0.03, 'The very nature of things', 'The very nature of things, in order to reveal herself to mankind, was at work in the different interpreters of different ages ...', PR);
  q(0.04, 'Nothing holds me back', '... since the sun of my wonderful speculation has shone fully a very few days ago: nothing holds me back.', PR);
  q(0.05, 'The golden vessels', '... I am stealing the golden vessels of the Egyptians, in order to build of them a temple for my God ...', PR);
  q(0.06, 'If you pardon me', 'If you pardon me, I shall rejoice; if you are enraged, I shall bear up.', PR);
  q(0.07, 'The die is cast', 'The die is cast, and I am writing the book—whether to be read by my contemporaries or by posterity matters not.', PR);
  q(0.08, 'Let it await its reader', 'Let it await its reader for a hundred years, if God Himself has been ready for His contemplator for six thousand years.', PR);
  p(1.01, 'Why only five solids', '\ue023', 'Why Only Five Solids', [['Count', 'V - E + F = 2\npF = 2E, \\; qV = 2E'], ['Divide', '\\frac{1}{p} + \\frac{1}{q} = \\frac{1}{2} + \\frac{1}{E}\n> \\frac{1}{2}'], ['Only five', '(3,3), \\; (4,3), \\; (3,4)\n(5,3), \\; (3,5) \\; \\qed\np, q \\ge 3']], 'After ' + CH(1) + '. p sides to a face, q faces at a corner');
  const solid = (at, sign, name, faces, V, E, F, k, why) => p(at, name, sign, name, [['', '\\text{' + faces + '}\nV - E + F = ' + V + ' - ' + E + ' + ' + F + ' = 2\n\\frac{r}{R} = ' + k]], 'After ' + CH(1) + '. ' + why);
  solid(1.02, '\ue021', 'The Cube', 'Six squares', 8, 12, 6, '\\frac{1}{\\sqrt{3}} \\approx 0.577', 'r inscribed, R circumscribed. Kepler set it between Saturn and Jupiter');
  solid(1.03, '\ue020', 'The Tetrahedron', 'Four triangles', 4, 6, 4, '\\frac{1}{3} \\approx 0.333', 'r inscribed, R circumscribed. Kepler set it between Jupiter and Mars');
  solid(1.04, '\ue023', 'The Dodecahedron', 'Twelve pentagons', 20, 30, 12, '0.795', 'r inscribed, R circumscribed. Kepler set it between Mars and the earth');
  solid(1.05, '\ue024', 'The Icosahedron', 'Twenty triangles', 12, 30, 20, '0.795', 'r inscribed, R circumscribed. Kepler set it between the earth and Venus');
  solid(1.06, '\ue022', 'The Octahedron', 'Eight triangles', 6, 12, 8, '\\frac{1}{\\sqrt{3}} \\approx 0.577', 'r inscribed, R circumscribed. Kepler set it between Venus and Mercury');
  p(1.07, 'The nest of the solids', '☉', 'The Nest of the Solids', [['Outer', '♄ \\; \ue021 \\; ♃\n♃ \\; \ue020 \\; ♂'], ['Middle', '♂ \\; \ue023 \\; ♁\n♁ \\; \ue024 \\; ♀'], ['Inner', '♀ \\; \ue022 \\; ☿']], 'After ' + CH(3) + '. A beautiful idea that the measurements refused');
  s(1.08, 'Take home: beautiful, and wrong', '\ue020', 'Beautiful, and Wrong', [['The dream', 'Five solids, six planets, one nest.'], ['The data', 'The numbers did not fit, so he kept looking.']], 'After ' + CH(3));
  p(2.01, 'The consonances', '♭', 'The Consonances', [['Octave', '1 ∶ 2\nf \\to 2f'], ['Fifth', '2 ∶ 3\nf \\to \\frac{3}{2} f'], ['Fourth', '3 ∶ 4\nf \\to \\frac{4}{3} f']], 'After ' + CH(2));
  p(2.02, 'A fifth and a fourth', '♯', 'A Fifth and a Fourth', [['', '\\frac{3}{2} \\times \\frac{4}{3} = 2\n\\text{A fifth and a fourth make an octave } \\qed']], 'After ' + CH(2));
  q(3.01, 'The orbit is elliptical', '... the planetary orbit is elliptical and the sun, the source of movement, is at one of the foci of this ellipse ...', CH(3) + ', citing his Commentaries on Mars');
  p(3.02, 'Kepler’s three laws', '\ue025', 'Kepler’s Three Laws', [['The path', 'r = \\frac{p}{1 + e \\cos \\theta}\n\\text{an ellipse, with}\n☉ \\text{ at a focus}'], ['The pace', '\\frac{dA}{dt} = \\text{constant}\n\\text{equal areas in}\n\\text{equal times}'], ['The period', 'T^{2} \\propto a^{3}\n\\text{one rule for}\n\\text{every planet}']], 'After ' + CH(3));
  p(3.03, 'The ellipse', '\ue025', 'The Ellipse', [['Two foci', 'r_{1} + r_{2} = 2a'], ['Off center', 'c = ea\n0 \\le e < 1'], ['Its width', 'b^{2} = a^{2} - c^{2}\nb = a \\sqrt{1 - e^{2}} \\; \\qed']], 'After ' + CH(3));
  p(3.04, 'Nearest and farthest', '☉', 'Nearest and Farthest', [['The distances', 'r_{\\min} = a(1 - e)\nr_{\\max} = a(1 + e)'], ['For the earth', 'a = 149.6 \\times 10^{9} \\text{ m}, \\; e = 0.0167\nr_{\\min} = 147.1 \\times 10^{9} \\text{ m}\nr_{\\max} = 152.1 \\times 10^{9} \\text{ m}']], 'After ' + CH(3) + '. Perihelion and aphelion, modern values');
  p(3.05, 'Faster when nearer', '☉', 'Faster When Nearer', [['Equal areas', 'r_{1} v_{1} = r_{2} v_{2}\n\\text{at the two ends}'], ['The ratio', '\\frac{v_{1}}{v_{2}} = \\frac{1 + e}{1 - e}\n♁ ∶ \\; 30.3 \\text{ and } 29.3 \\text{ km/s}']], 'After ' + CH(3));
  p(3.06, 'Why equal areas', '△', 'Why Equal Areas', [['No twist', '\\vec{F} \\; \\parallel \\; \\vec{r}\n\\vec{r} \\times \\vec{F} = 0\n\\Rightarrow \\vec{L} = \\text{constant}'], ['So', '\\frac{dA}{dt} = \\frac{1}{2} r^{2} \\dot{\\theta} = \\frac{L}{2m}\n= \\text{constant } \\qed']], 'After ' + CH(3) + '. The reason is Newton’s');
  q(3.07, 'I believed I was dreaming', '... I first believed I was dreaming and was presupposing the object of my search among the principles.', CH(3));
  q(3.08, 'The third law', 'But it is absolutely certain and exact that the ratio which exists between the periodic times of any two planets is precisely the ratio of the 3/2th power of the mean distances ...', CH(3));
  p(3.09, 'Saturn from its year', '♄', 'Saturn from Its Year', [['The rule', 'T^{2} = a^{3}\n\\text{in years and au}'], ['Take the root', 'T = 30\na = \\sqrt[3]{30^{2}}'], ['Out comes', 'a = 9.65 \\text{ au}\n\\text{Measured: } 9.58']], 'After ' + CH(3) + ', Kepler’s own example');
  p(3.10, 'The third law from gravity', '\ue025', 'Why the Third Law Holds', [['Pull equals turn', '\\frac{GMm}{r^{2}} = m \\omega^{2} r\n\\omega = \\frac{2\\pi}{T}'], ['So', 'T^{2} = \\frac{4\\pi^{2}}{GM} r^{3}\n\\text{The planet’s mass}\n\\text{drops out } \\qed']], 'After ' + CH(3) + '. The reason is Newton’s, for a circle');
  s(3.11, 'Take home: the numbers decide', '☉', 'The Numbers Decide', [['', 'He loved circles. The numbers said ellipse. He believed the numbers.']], 'After ' + CH(3));
  p(4.01, 'The interval a planet sings', '♭', 'The Song of a Planet', [['Its two speeds', '\\frac{\\omega_{\\max}}{\\omega_{\\min}} = \\left( \\frac{1 + e}{1 - e} \\right)^{2}'], ['For the earth', 'e = 0.0167\n1.069 \\approx \\frac{16}{15}\n\\text{a semitone}']], 'After ' + CH(4) + '. Angular speeds seen from the sun');
  p(5.01, 'The scale of the planets', '♯', 'The Scale of the Planets', [['Slow', '♄ \\; 4 ∶ 5\n♃ \\; 5 ∶ 6'], ['Middle', '♂ \\; 2 ∶ 3\n♁ \\; 15 ∶ 16'], ['Quick', '♀ \\; 24 ∶ 25\n☿ \\; 5 ∶ 12']], 'After ' + CH(4) + '. Slowest to fastest, as Kepler gave them');
  q(6.01, 'The Earth sings MI, FA, MI', 'The Earth sings MI, FA, MI so that you may infer even from the syllables that in this our domicile MIsery and FAmine obtain.', CH(6));
  q(7.01, 'Follow after, ye modern musicians', 'Follow after, ye modern musicians, and judge the thing according to your arts, which were unknown to antiquity.', CH(7));
  q(7.02, 'She has whispered', '... she has whispered to the human mind, the favorite daughter of God the Creator, how she exists in the innermost bosom.', CH(7) + ', on Nature');
  q(7.03, 'Everlasting polyphony', '... the movements of the heavens are nothing except a certain everlasting polyphony (intelligible, not audible) ...', CH(7));
  q(7.04, 'Some short part of an hour', '... that he might play the everlastingness of all created time in some short part of an hour by means of an artistic concord of many voices ...', CH(7));
  s(7.05, 'Take home: the choir of six', '♯', 'The Choir of Six', [['Bass', 'Saturn and Jupiter, low and slow.'], ['Tenor and alto', 'Mars is the tenor. The earth and Venus sing alto.'], ['Soprano', 'Mercury, high and quick.']], 'After ' + CH(8));
  q(9.01, 'The narrows of my intellect', '... I have made manifest the glory of Thy works, as much of its infinity as the narrows of my intellect could apprehend.', CH(9));
  q(9.02, 'The wonderful beauty of Thy works', 'If I have been allured into rashness by the wonderful beauty of Thy works ... be gentle and merciful and pardon me ...', CH(9));
  q(10.01, 'Great is our Lord', 'Great is our Lord and great His virtue and of His wisdom there is no number ...', CH(10) + ', quoting Psalm 147');
  q(10.02, 'Praise Him, ye celestial harmonies', 'Praise Him, ye celestial harmonies, praise Him, ye judges of the harmonies uncovered ...', CH(10));
  q(10.03, 'There is still more beyond', '... those which we know are the least part of them; because there is still more beyond.', CH(10));

  /* ======================================== 4. Newton ======================================== */
  list = all.newton;
  const PF = 'Preface to the First Edition', LAW = 'Axioms, or Laws of Motion', B3 = 'Book III, ', GS = 'Book III, General Scholium';
  q(0.01, 'The errors are in the artificers', '... the errors are not in the art, but in the artificers.', PF);
  q(0.02, 'From motions to forces', '... from the phenomena of motions to investigate the forces of nature, and then from these forces to demonstrate the other phenomena ...', PF);
  q(0.03, 'I wish we could derive the rest', 'I wish we could derive the rest of the phenomena of nature by the same kind of reasoning from mechanical principles ...', PF);
  q(0.04, 'Some truer method', '... I hope the principles here laid down will afford some light either to this or some truer method of philosophy.', PF);
  q(0.11, 'The quantity of matter', 'The quantity of matter is the measure of the same, arising from its density and bulk conjunctly.', 'Definition I');
  p(0.12, 'Mass and momentum', '△', 'Mass and Momentum', [['Matter', 'm = \\rho V\n\\text{in kilograms}'], ['Motion', '\\vec{p} = m \\vec{v}\n\\text{in kg m/s}']], 'After Definitions I and II');
  p(0.13, 'The pull toward a center', '○', 'The Pull toward a Center', [['Going around', 'v = \\omega r\n\\vec{r} \\text{ turns, } \\vec{v} \\text{ turns with it}'], ['The pull', 'a = \\omega v = \\frac{v^{2}}{r}\nF = \\frac{m v^{2}}{r} \\; \\qed']], 'After Definition V, on centripetal force');
  q(0.14, 'Absolute time', 'Absolute, true, and mathematical time, of itself, and from its own nature flows equably without regard to anything external ...', 'Definitions, Scholium');
  q(0.15, 'Absolute space', 'Absolute space, in its own nature, without regard to anything external, remains always similar and immovable.', 'Definitions, Scholium');
  p(0.20, 'The three laws of motion', '→', 'The Three Laws of Motion', [['Law I', '\\sum \\vec{F} = 0\n\\Rightarrow \\vec{v} = \\text{constant}'], ['Law II', '\\vec{F} = \\frac{d\\vec{p}}{dt}\n= m \\vec{a}'], ['Law III', '\\vec{F}_{12} = -\\vec{F}_{21}\n\\text{always in pairs}']], LAW);
  q(0.21, 'Law I', 'Every body perseveres in its state of rest, or of uniform motion in a right line, unless it is compelled to change that state by forces impressed thereon.', LAW + ', Law I');
  q(0.22, 'Law II', 'The alteration of motion is ever proportional to the motive force impressed; and is made in the direction of the right line in which that force is impressed.', LAW + ', Law II');
  q(0.23, 'Law III', 'To every action there is always opposed an equal reaction ...', LAW + ', Law III');
  q(0.24, 'If you press a stone', 'If you press a stone with your finger, the finger is also pressed by the stone.', LAW + ', Law III');
  p(0.25, 'Forces add as arrows', '△', 'Forces Add as Arrows', [['Two pushes', '\\vec{R} = \\vec{A} + \\vec{B}\n\\text{the diagonal of the}\n\\text{parallelogram}'], ['Its length', 'R^{2} = A^{2} + B^{2}\n+ 2AB \\cos \\theta'], ['At right angles', '\\theta = 90\\degree\nR^{2} = A^{2} + B^{2} \\; \\qed']], LAW + ', Corollary I');
  p(0.26, 'Momentum is kept', '↔', 'Momentum Is Kept', [['In pairs', '\\vec{F}_{12} + \\vec{F}_{21} = 0'], ['Law II', '\\frac{d}{dt} (\\vec{p}_{1} + \\vec{p}_{2}) = 0'], ['Therefore', '\\vec{p}_{1} + \\vec{p}_{2}\n= \\text{constant } \\qed']], LAW + ', Corollary III');
  p(0.27, 'The center of gravity glides on', '→', 'The Center Glides On', [['The center', '\\vec{R} = \\frac{m_{1} \\vec{r}_{1} + m_{2} \\vec{r}_{2}}{m_{1} + m_{2}}'], ['No outside force', '(m_{1} + m_{2}) \\ddot{\\vec{R}} = 0\n\\therefore \\dot{\\vec{R}} = \\text{constant } \\qed']], LAW + ', Corollary IV');
  p(1.01, 'The limit', '→', 'What a Limit Is', [['Ever nearer', '\\text{Nearer than any}\n\\text{given difference}'], ['Today', '\\forall \\varepsilon > 0 \\; \\exists \\delta > 0\n0 < |x - a| < \\delta\n\\Rightarrow |f(x) - L| < \\varepsilon']], 'After Book I, Section I, Lemma I');
  p(1.02, 'The area under a curve', '∫', 'The Area under a Curve', [['Inside, outside', 'L_{n} \\le A \\le U_{n}\n\\text{thin rectangles}'], ['The gap', 'U_{n} - L_{n}\n= |f(b) - f(a)| \\, \\Delta x'], ['Squeeze', '\\Delta x \\to 0\nA = \\int_{a}^{b} f(x) \\, dx \\; \\qed']], 'After Book I, Section I, Lemma II. For a curve that only rises or only falls');
  p(1.03, 'Arc and chord', '⌒', 'The Arc and the Chord', [['', '\\frac{\\text{chord}}{\\text{arc}} = \\frac{2R \\sin(\\theta / 2)}{R \\theta}\n\\lim_{\\theta \\to 0} \\frac{\\sin(\\theta / 2)}{\\theta / 2} = 1 \\; \\qed']], 'After Book I, Section I, Lemma VII');
  p(1.04, 'Equal areas, by triangles', '△', 'Equal Areas, by Triangles', [['No force', 'AB = Bc\n△SAB = △SBc\n\\text{equal bases}'], ['A pull to S', 'cC \\; \\parallel \\; SB\n△SBc = △SBC\n\\text{equal heights}'], ['Therefore', '△SAB = △SBC\n\\text{equal areas in}\n\\text{equal times } \\qed']], 'Book I, Proposition I, Theorem I');
  p(1.05, 'The inverse square law', '☉', 'The Inverse Square Law', [['The turn', 'a = \\frac{4\\pi^{2} r}{T^{2}}'], ['Kepler', 'T^{2} = k r^{3}'], ['Therefore', 'a = \\frac{4\\pi^{2}}{k} \\cdot \\frac{1}{r^{2}}\na \\propto \\frac{1}{r^{2}} \\; \\qed']], 'After Book I, Proposition IV, Corollary VI');
  p(1.06, 'The three orbits', '☄', 'The Three Orbits', [['Bound', 'E < 0\ne < 1\n\\text{an ellipse}'], ['Just free', 'E = 0\ne = 1\n\\text{a parabola}'], ['Free', 'E > 0\ne > 1\n\\text{a hyperbola}']], 'After Book I, Section III');
  p(1.07, 'Outside a sphere', '○', 'Outside a Sphere', [['Every shell', '\\text{pulls as if all its mass}\n\\text{lay at its center}'], ['So', 'F = \\frac{GMm}{r^{2}}, \\; r \\ge R\n\\text{for the whole ball } \\qed']], 'After Book I, Proposition LXXI, Theorem XXXI');
  p(1.08, 'Inside a hollow shell', '○', 'Inside a Hollow Shell', [['Two thin cones', '\\frac{dA_{1}}{r_{1}^{2}} = \\frac{dA_{2}}{r_{2}^{2}}\n\\text{near side, far side}'], ['They cancel', '\\frac{G \\sigma \\, dA_{1}}{r_{1}^{2}} - \\frac{G \\sigma \\, dA_{2}}{r_{2}^{2}} = 0\n\\therefore g = 0 \\; \\qed']], 'After Book I, Proposition LXX, Theorem XXX');
  p(1.09, 'Down a tunnel', '↓', 'Down a Tunnel', [['The mass below', 'M(r) = M \\frac{r^{3}}{R^{3}}'], ['Its pull', 'g(r) = \\frac{GM(r)}{r^{2}} = g \\frac{r}{R}\n\\text{zero at the center } \\qed']], 'After Book I, Proposition LXXIII. For a ball of even density');
  p(2.01, 'Slowed by resistance', '→', 'Slowed by Resistance', [['', 'm \\frac{dv}{dt} = -kv \\Rightarrow v = v_{0} e^{-kt/m}\n\\text{The whole path: } \\frac{m v_{0}}{k}']], 'After Book II, Section I');
  p(2.02, 'The speed of sound', '⌒', 'The Speed of Sound', [['Newton', 'c = \\sqrt{\\frac{P}{\\rho}}\n= 280 \\text{ m/s}'], ['With heat', 'c = \\sqrt{\\frac{\\gamma P}{\\rho}}\n= 331 \\text{ m/s}']], 'After Book II, Section VIII. Air at 0 °C; the heat was added by Laplace');
  s(2.03, 'Take home: right idea, wrong number', '⌒', 'Right Idea, Wrong Number', [['', 'His sound was too slow by a sixth. The idea was sound. The heat was missing.']], 'After Book II, Section VIII');
  q(3.01, 'Nature does nothing in vain', '... Nature does nothing in vain, and more is in vain when less will serve ...', B3 + 'Rule I, citing the philosophers');
  q(3.02, 'Pleased with simplicity', '... Nature is pleased with simplicity, and affects not the pomp of superfluous causes.', B3 + 'Rule I');
  q(3.03, 'The same causes', '... to the same natural effects we must, as far as possible, assign the same causes.', B3 + 'Rule II');
  q(3.04, 'Dreams and vain fictions', 'We are certainly not to relinquish the evidence of experiments for the sake of dreams and vain fictions of our own devising ...', B3 + 'Rule III');
  q(3.05, 'The analogy of Nature', '... the analogy of Nature, which uses to be simple, and always consonant to itself.', B3 + 'Rule III');
  s(3.06, 'Take home: the rules of reasoning', '∴', 'The Rules of Reasoning', [['Causes', 'Admit no more than you need. Like effects have like causes.'], ['Evidence', 'What is true of all we test, hold true of all. Keep it until a new fact corrects it.']], 'After ' + B3 + 'Rules I to IV');
  q(3.10, 'The moon is held in its orbit', '... by the force of gravity is continually drawn off from a rectilinear motion, and retained in its orbit.', B3 + 'Proposition IV, on the moon');
  p(3.11, 'The apple and the moon', '☽', 'The Apple and the Moon', [['The apple', 'g = 9.81 \\text{ m/s}^{2}\n\\text{at } 1 \\text{ radius}'], ['The moon', 'a = \\frac{4\\pi^{2} r}{T^{2}}\n= 0.0027 \\text{ m/s}^{2}\n\\text{at } 60 \\text{ radii}'], ['One law', '\\frac{g}{60^{2}} = 0.0027\n\\text{the same force } \\qed']], 'After ' + B3 + 'Proposition IV, Theorem IV');
  q(3.12, 'All bodies gravitate', '... all bodies gravitate towards every planet ...', B3 + 'Proposition VI, Theorem VI');
  p(3.13, 'One mass, two meanings', '≡', 'One Mass, Two Meanings', [['Two masses', 'm_{i} a = m_{g} g\n\\text{to move, to weigh}'], ['The pendulum', 'T = 2\\pi \\sqrt{\\frac{m_{i} L}{m_{g} g}}\n\\text{Gold, wood and salt agree:}\nm_{i} = m_{g} \\text{ to } 1 \\text{ in } 1000']], 'After ' + B3 + 'Proposition VI, Theorem VI');
  p(3.14, 'Universal gravitation', '♁', 'Universal Gravitation', [['', 'F = \\frac{G m_{1} m_{2}}{r^{2}}\nG = 6.674 \\times 10^{-11} \\text{ N m}^{2} \\text{/kg}^{2}']], 'After ' + B3 + 'Proposition VII, Theorem VII. G was first measured by Cavendish, 1798');
  p(3.15, 'Weighing the sun', '☉', 'Weighing the Sun', [['The orbit', 'M = \\frac{4\\pi^{2} a^{3}}{G T^{2}}'], ['The numbers', 'a = 1.496 \\times 10^{11} \\text{ m}\nT = 3.156 \\times 10^{7} \\text{ s}'], ['The mass', 'M = 1.99 \\times 10^{30} \\text{ kg}\n= 333\\,000 \\, ♁']], 'After ' + B3 + 'Proposition VIII');
  p(3.16, 'The earth is wider than tall', '♁', 'Wider Than Tall', [['Newton', '\\frac{a - b}{a} = \\frac{1}{230}\n\\text{for an even earth}'], ['Measured', 'a = 6378 \\text{ km}, \\; b = 6357 \\text{ km}\n\\frac{a - b}{a} = \\frac{1}{298}']], 'After ' + B3 + 'Proposition XIX');
  p(3.17, 'Why there are two tides', '☽', 'Why There Are Two Tides', [['Near and far', '\\text{Pulled more, near the moon.}\n\\text{Pulled less, far from it.}'], ['The stretch', '\\Delta g = \\frac{2GMR}{d^{3}}'], ['Who wins', '☽ ∶ ☉ = 2.2 ∶ 1\n\\text{near beats large } \\qed']], 'After ' + B3 + 'Proposition XXIV');
  q(3.18, 'The comets move in conic sections', '... the comets move in some of the conic sections, having their foci in the center of the sun ...', B3 + 'Proposition XL, Theorem XX');
  q(3.20, 'This most beautiful system', 'This most beautiful system of the sun, planets, and comets, could only proceed from the counsel and dominion of an intelligent and powerful Being.', GS);
  q(3.21, 'From every system light', '... from every system light passes into all the other systems ...', GS);
  q(3.22, 'As a blind man', 'As a blind man has no idea of colors, so have we no idea of the manner by which the all-wise God perceives and understands all things.', GS);
  q(3.23, 'We know not', '... what the real substance of anything is we know not.', GS);
  q(3.24, 'I frame no hypotheses', '... I frame no hypotheses; for whatever is not deduced from the phenomena is to be called an hypothesis ...', GS);
  q(3.25, 'Gravity does really exist', '... to us it is enough that gravity does really exist, and act according to the laws which we have explained ...', GS);
  p(3.30, 'The cannon on the mountain', '♁', 'The Cannon on the Mountain', [['Fall around', 'g = \\frac{v^{2}}{R}\n\\text{The ground curves away}\n\\text{as the ball falls.}'], ['The speed', 'v = \\sqrt{gR}\n= 7.9 \\text{ km/s}'], ['Once around', 'T = 2\\pi \\sqrt{\\frac{R}{g}}\n= 84 \\text{ min}']], 'After Definition V and The System of the World');
  p(3.31, 'To leave the earth', '☄', 'To Leave the Earth', [['Just enough', '\\frac{1}{2} m v^{2} = \\frac{GMm}{R}'], ['The speed', 'v = \\sqrt{\\frac{2GM}{R}}\n= 11.2 \\text{ km/s } \\qed']], 'After The System of the World. Air resistance left out');
  s(3.32, 'Take home: one law, two worlds', '☽', 'One Law, Two Worlds', [['Below', 'The apple falls.'], ['Above', 'The moon falls too, and keeps missing.'], ['Together', 'Heaven and earth obey one law.']], 'After ' + B3 + 'Proposition IV');

  /* ======================================== 5. Einstein ======================================== */
  list = all.einstein;
  const ED = n => 'On the Electrodynamics of Moving Bodies, 1905' + (n ? ', section ' + n : ''), EM = 'Does the Inertia of a Body Depend upon Its Energy-Content?, 1905',
    GR = n => 'The Foundation of the General Theory of Relativity, 1916' + (n ? ', section ' + n : ''), MK = 'Hermann Minkowski, Space and Time, 1908', CO = 'Cosmological Considerations, 1917';
  q(1.01, 'The magnet and the conductor', 'The observable phenomenon here depends only on the relative motion of the conductor and the magnet ...', ED());
  q(1.02, 'No absolute rest', '... the phenomena of electrodynamics as well as of mechanics possess no properties corresponding to the idea of absolute rest.', ED());
  q(1.03, 'The principle of relativity', '... the same laws of electrodynamics and optics will be valid for all frames of reference for which the equations of mechanics hold good.', ED());
  q(1.04, 'A definite velocity c', '... light is always propagated in empty space with a definite velocity c which is independent of the state of motion of the emitting body.', ED());
  q(1.05, 'The ether is superfluous', 'The introduction of a “luminiferous ether” will prove to be superfluous ...', ED());
  p(1.06, 'The two postulates', '☆', 'The Two Postulates', [['Relativity', '\\text{The laws are the same}\n\\text{in every steady frame.}'], ['Light', 'c = 299\\,792\\,458 \\text{ m/s}\n\\text{for every observer.}']], 'After ' + ED());
  q(1.10, 'From A to B and back', 'We establish by definition that the “time” required by light to travel from A to B equals the “time” it requires to travel from B to A.', ED(1));
  p(1.20, 'Now is not the same for all', '≢', 'Now Is Not the Same for All', [['For one', '\\Delta t = 0\n\\text{two flashes at once,}\n\\Delta x \\text{ apart}'], ['For another', '\\Delta t′ = \\gamma \\left( \\Delta t - \\frac{v \\Delta x}{c^{2}} \\right)'], ['Therefore', '\\Delta t′ = -\\frac{\\gamma v \\Delta x}{c^{2}} \\ne 0\n\\text{not at once } \\qed']], 'After ' + ED(2));
  p(1.30, 'The Lorentz transformation', '⇔', 'The Lorentz Transformation', [['Space', 'x′ = \\gamma (x - vt)\ny′ = y, \\; z′ = z'], ['Time', 't′ = \\gamma \\left( t - \\frac{vx}{c^{2}} \\right)'], ['The factor', '\\gamma = \\frac{1}{\\sqrt{1 - v^{2}/c^{2}}}\n\\gamma \\ge 1']], 'After ' + ED(3));
  p(1.31, 'Light keeps its speed', '☆', 'Light Keeps Its Speed', [['Transform', 'ct′ = \\gamma (ct - \\beta x)\nx′ = \\gamma (x - \\beta ct)\n\\beta = v/c'], ['Subtract', 'c^{2}t′^{2} - x′^{2}\n= \\gamma^{2} (1 - \\beta^{2})(c^{2}t^{2} - x^{2})'], ['Therefore', '\\gamma^{2} (1 - \\beta^{2}) = 1\nx = ct \\Rightarrow x′ = ct′ \\; \\qed']], 'After ' + ED(3));
  q(1.40, 'Shrivel up into plane figures', 'For v = c all moving objects ... shrivel up into plane figures.', ED(4));
  q(1.41, 'Our deliberations become meaningless', 'For velocities greater than that of light our deliberations become meaningless ...', ED(4));
  q(1.42, 'An infinitely great velocity', '... the velocity of light in our theory plays the part, physically, of an infinitely great velocity.', ED(4));
  p(1.43, 'Moving clocks run slow', '☆', 'Moving Clocks Run Slow', [['The light clock', '\\text{at rest: } c \\Delta t_{0}\n\\text{one tick, straight up}'], ['Seen moving', '(c \\Delta t)^{2}\n= (v \\Delta t)^{2} + (c \\Delta t_{0})^{2}'], ['Therefore', '\\Delta t = \\frac{\\Delta t_{0}}{\\sqrt{1 - v^{2}/c^{2}}}\n= \\gamma \\Delta t_{0} \\; \\qed']], 'After ' + ED(4));
  p(1.44, 'Moving lengths shrink', '→', 'Moving Lengths Shrink', [['Mark both ends', '\\Delta t = 0\n\\ell_{0} = \\Delta x′ = \\gamma \\Delta x'], ['Therefore', '\\ell = \\Delta x = \\frac{\\ell_{0}}{\\gamma}\n= \\ell_{0} \\sqrt{1 - v^{2}/c^{2}} \\; \\qed']], 'After ' + ED(4));
  q(1.45, 'A clock at the equator', '... a balance-clock at the equator must go more slowly, by a very small amount, than a precisely similar clock situated at one of the poles ...', ED(4));
  p(1.46, 'The traveling clock', '♁', 'The Traveling Clock', [['It falls behind', '\\Delta \\approx \\frac{t v^{2}}{2c^{2}}'], ['At the equator', 'v = 465 \\text{ m/s}\n\\Delta \\approx 1.0 \\times 10^{-7} \\text{ s a day}\n\\text{from speed alone}']], 'After ' + ED(4) + '. Gravity changes the clock too: see 1916');
  p(1.50, 'Adding speeds', '→', 'Adding Speeds', [['The rule', 'w = \\frac{u + v}{1 + uv/c^{2}}'], ['With light', 'u = c \\Rightarrow w = \\frac{c + v}{1 + v/c} = c\n\\text{Nothing outruns it } \\qed']], 'After ' + ED(5));
  p(1.60, 'Light from Maxwell’s equations', '□', 'Light from Maxwell’s Equations', [['', '\\nabla^{2} \\vec{E} - \\frac{1}{c^{2}} \\frac{\\partial^{2} \\vec{E}}{\\partial t^{2}} = 0\nc = \\frac{1}{\\sqrt{\\varepsilon_{0} \\mu_{0}}}']], 'After ' + ED(6) + '. In empty space');
  p(1.70, 'The color of motion', '☆', 'The Color of Motion', [['Going away', 'f′ = f \\sqrt{\\frac{1 - \\beta}{1 + \\beta}}\n\\text{redder}'], ['Coming near', 'f′ = f \\sqrt{\\frac{1 + \\beta}{1 - \\beta}}\n\\text{bluer}']], 'After ' + ED(7) + ', Doppler’s principle');
  s(1.80, 'Take home: whose time?', '☆', 'Whose Time?', [['', 'Every clock is right, for the one who carries it.']], 'After ' + ED(4));
  p(2.01, 'Mass is energy', '☉', 'Mass Is Energy', [['Give off light', '\\text{Two flashes, L/2 each,}\n\\text{opposite ways}'], ['Seen moving', 'L′ = \\gamma L\n\\Delta K = L(\\gamma - 1)\n\\approx \\frac{1}{2} \\frac{L}{c^{2}} v^{2}'], ['Therefore', '\\Delta m = \\frac{L}{c^{2}}\nE = mc^{2} \\; \\qed']], 'After ' + EM + ' L: the energy given off');
  q(2.02, 'A measure of its energy-content', 'The mass of a body is a measure of its energy-content ...', EM);
  q(2.03, 'With radium salts', 'It is not impossible that with bodies whose energy-content is variable to a high degree (e.g. with radium salts) the theory may be successfully put to the test.', EM);
  q(2.04, 'Radiation conveys inertia', 'If the theory corresponds to the facts, radiation conveys inertia between the emitting and absorbing bodies.', EM);
  p(2.05, 'What one kilogram holds', '☉', 'What One Kilogram Holds', [['', 'E = mc^{2} = 1 \\text{ kg} \\times (3.00 \\times 10^{8} \\text{ m/s})^{2}\n= 9.0 \\times 10^{16} \\text{ J}\n\\approx 25 \\times 10^{12} \\text{ W h}']], 'After ' + EM);
  p(2.06, 'Energy and momentum', '△', 'Energy and Momentum', [['One triangle', 'E^{2} = (pc)^{2} + (mc^{2})^{2}'], ['Its two sides', 'p = 0 \\Rightarrow E = mc^{2}\nm = 0 \\Rightarrow E = pc']], 'After the papers of 1905');
  q(3.01, 'Space and time become shadows', 'Henceforth, the old conception of space for itself, and time for itself shall reduce to a mere shadow ...', MK);
  q(3.02, 'A chapter of four-dimensional physics', 'The three-dimensional geometry will be a chapter of four-dimensional physics.', MK);
  p(3.03, 'The interval', '◇', 'The Interval', [['Agreed by all', 's^{2} = c^{2} \\Delta t^{2} - \\Delta x^{2}\n- \\Delta y^{2} - \\Delta z^{2}'], ['Like Pythagoras', '\\text{but time enters}\n\\text{with the other sign}']], 'After ' + MK);
  p(3.04, 'Past, future and elsewhere', '◇', 'Past, Future, Elsewhere', [['Within reach', 's^{2} > 0\n\\text{cause and effect}'], ['Along light', 's^{2} = 0\nx = ct'], ['Out of reach', 's^{2} < 0\n\\text{no signal can cross}']], 'After ' + MK);
  s(3.05, 'Take home: here and now', '◇', 'Here and Now', [['Space', 'Where it happens.'], ['Time', 'When it happens.'], ['Spacetime', 'Both at once, and only both.']], 'After ' + MK);
  q(4.01, 'Valid for any system', 'The laws of physics must be so constituted that they should remain valid for any system of co-ordinates moving in any manner.', GR(2));
  q(4.02, 'The same acceleration to all bodies', '... the remarkable property of imparting the same acceleration to all bodies.', GR(2) + ', on gravitation');
  p(4.03, 'Falling is floating', '≡', 'Falling Is Floating', [['In the box', '\\text{At rest on the ground,}\n\\text{or in a rocket that gains}\n\\text{speed at the rate g}'], ['The masses', 'm_{i} a = m_{g} g\nm_{i} = m_{g}\n\\Rightarrow a = g'], ['No test', '\\text{inside a small box}\n\\text{can tell them apart } \\qed']], 'After ' + GR(2) + ': the equivalence principle');
  q(4.04, 'Coincidences', 'The results of our measurements are nothing else than well-proved theorems about such coincidences of material points ...', GR(3));
  p(4.05, 'The straightest path', '⌒', 'The Straightest Path', [['', '\\frac{d^{2} x^{\\lambda}}{d\\tau^{2}} + \\Gamma^{\\lambda}_{\\mu\\nu} \\frac{dx^{\\mu}}{d\\tau} \\frac{dx^{\\nu}}{d\\tau} = 0\n\\text{A falling body goes straight, in curved spacetime.}']], 'After ' + GR(9));
  p(4.06, 'The field equations', '⇔', 'The Field Equations', [['Geometry', 'G_{\\mu\\nu} = R_{\\mu\\nu} - \\frac{1}{2} R g_{\\mu\\nu}'], ['equals', 'G_{\\mu\\nu} = \\frac{8\\pi G}{c^{4}} T_{\\mu\\nu}'], ['Matter', 'T_{\\mu\\nu}\n\\text{energy, momentum}\n\\text{and pressure}']], 'After ' + GR(16));
  p(4.07, 'Newton inside Einstein', '⊂', 'Newton inside Einstein', [['Slow and weak', 'v \\ll c, \\; |\\Phi| \\ll c^{2}\ng_{00} \\approx 1 + \\frac{2\\Phi}{c^{2}}'], ['What is left', '\\nabla^{2} \\Phi = 4\\pi G \\rho\n\\vec{a} = -\\nabla \\Phi \\; \\qed']], 'After ' + GR(21));
  p(4.08, 'Clocks run slow down low', '♁', 'Clocks Run Slow Down Low', [['The shift', '\\frac{\\Delta f}{f} = \\frac{g h}{c^{2}}'], ['For one meter', '= \\frac{9.8 \\times 1}{(3.00 \\times 10^{8})^{2}}\n= 1.1 \\times 10^{-16}']], 'After ' + GR(22));
  q(4.09, 'A ray of light grazing the sun', '... a ray of light just grazing the sun would suffer a bending of 1.7″ ...', GR(22));
  p(4.10, 'Light bends by the sun', '☉', 'Light Bends by the Sun', [['Newton’s way', '\\frac{2GM}{c^{2} b} = 0.87″'], ['Einstein', '\\alpha = \\frac{4GM}{c^{2} b}\n= 1.75″'], ['The test', '\\text{the eclipse of}\n29 \\text{ May } 1919\n\\text{chose Einstein}']], 'After ' + GR(22) + '. b: the radius of the sun');
  q(4.11, 'Mercury, 43 seconds of arc', 'The calculation gives for the planet Mercury, a rotation of path of amount 43″ per century ...', GR(22));
  p(4.12, 'The orbit of Mercury turns', '☿', 'The Orbit of Mercury Turns', [['Each orbit', '\\Delta \\varphi = \\frac{6\\pi GM}{c^{2} a (1 - e^{2})}\n= 5.0 \\times 10^{-7} \\text{ rad}'], ['Each century', '415 \\text{ orbits}\n\\Rightarrow 43″ \\; \\qed']], 'After ' + GR(22));
  s(4.13, 'Take home: matter and spacetime', '☉', 'Matter and Spacetime', [['Matter', 'bends spacetime.'], ['Spacetime', 'guides matter.']], 'After ' + GR());
  p(5.01, 'A universe that stands still', '○', 'A Universe That Stands Still', [['A new term', 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu}\n= \\frac{8\\pi G}{c^{4}} T_{\\mu\\nu}'], ['The balance', '\\Lambda = \\frac{4\\pi G \\rho}{c^{2}} = \\frac{1}{R^{2}}\n\\text{no edge, yet finite}']], 'After ' + CO + '. Later the universe was found to expand');
  s(5.02, 'Take home: finite, with no edge', '○', 'Finite, with No Edge', [['', 'Walk straight on, and you could come home again.']], 'After ' + CO + ', for a closed universe');

  /* ======================================== the pages ========================================
     Each work has its own turn of styles. A page is Letter, landscape unless its style is a tall one; the page
     designer turns it, and stacks the parts of a proof when it stands them up (see turn in poster.js). */
  const W = 279.4, H = 215.9, r1 = n => Math.round(n * 10) / 10, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const box = (x, y, w, h) => ({ type: 'none', x: r1(x), y: r1(y), w: r1(w), h: r1(h), border: true });
  const penFor = x => clamp(r1(x / 5.6), 0.5, 6);
  /* a pen about right for the size the words will come out at, so the weight suits the letters */
  function text(words, x, y, w, h, more) {
    const n = words.length, longest = Math.max(...words.split(/\s+/).map(a => a.length)), iw = w - 6, ih = h - 6;
    const size = Math.min(Math.sqrt(0.72 * iw * ih / (2.1 * n)), iw / (0.8 * longest), ih / 2.7);
    return Object.assign({ type: 'text', x: r1(x), y: r1(y), w: r1(w), h: r1(h), text: words, nib: penFor(size) }, more);
  }
  const bare = l => l.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\(left|right|,|;)/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}_^\\]/g, '');
  function math(src, x, y, w, h) {
    const L = src.split('\n'), tall = L.reduce((a, l) => a + (/\\(d?frac|int|lim|sum)/.test(l) ? 5.4 : 3), 0), wide = Math.max(...L.map(l => bare(l).length * (/\\frac/.test(l) ? 0.72 : 0.86)));
    return { type: 'text', x: r1(x), y: r1(y), w: r1(w), h: r1(h), text: src, nib: clamp(r1(Math.min((h - 6) / tall, (w - 6) / wide) / 5.6), 0.5, 4), math: true, gap: 1.5 };
  }
  const sign = (c, x, y, d) => ({ type: 'text', x: r1(x), y: r1(y), w: r1(d), h: r1(d), text: c, nib: clamp(r1(d / 13), 0.6, 3.5), slant: 0 });
  const small = (where, x, y, w, role) => Object.assign({ type: 'text', x: r1(x), y: r1(y), w: r1(w), h: 17.5, text: where, nib: 0.5, xh: 4, gap: 0.2, fit: false }, role ? { role: 'by' } : {});
  const page = (tiles, tall) => ({ orient: tall ? 'portrait' : 'landscape', pw: tall ? H : W, ph: tall ? W : H, tone: 'black', font: 'solid', line: 0.35, tiles: tiles });
  const Q = { role: 'quote' };
  const STYLES = {
    plain: (t, c, r) => page([box(8, 8, W - 16, H - 16), text(t, 14, 14, W - 28, 172, Q), small(r, 14, 189, W - 28, 1)]),
    frame: (t, c, r) => page([box(8, 8, W - 16, H - 16), box(12, 12, W - 24, H - 24), text(t, 18, 18, W - 36, 164, Q), small(r, 18, 185, W - 36, 1)]),
    crown: (t, c, r) => page([box(8, 8, W - 16, H - 16), sign(c, W / 2 - 20, 12, 40), text(t, 14, 52, W - 28, 134, Q), small(r, 14, 189, W - 28, 1)]),
    beside: (t, c, r) => page([box(8, 8, 74, H - 16), box(82, 8, W - 90, H - 16), sign(c, 15, H / 2 - 30, 60), text(t, 87, 14, W - 100, 172, Q), small(r, 87, 189, W - 100, 1)]),
    corners: (t, c, r) => page([sign(c, 6, 6, 26), sign(c, W - 32, 6, 26), sign(c, 6, H - 32, 26), sign(c, W - 32, H - 32, 26), text(t, 30, 26, W - 60, 156, Q), small(r, 34, 190, W - 68, 1)]),
    scroll: (t, c, r) => page([box(8, 8, H - 16, W - 16), sign(c, H / 2 - 24, 14, 48), text(t, 14, 64, H - 28, 180, Q), small(r, 14, 250, H - 28, 1)], true),
    bands: (t, c, r) => page([box(8, 8, W - 16, 34), box(8, 42, W - 16, 140), box(8, 182, W - 16, 26), sign(c, W / 2 - 15, 10, 30), text(t, 14, 46, W - 28, 132, Q), small(r, 14, 186, W - 28, 1)])
  };
  const TURNS = { copernicus: ['frame', 'crown', 'plain', 'scroll'], galileo: ['bands', 'plain', 'beside'], kepler: ['corners', 'crown', 'scroll', 'frame'], newton: ['frame', 'beside', 'plain', 'scroll', 'bands'], einstein: ['plain', 'corners', 'beside', 'bands'] };
  /* a line that reads as words, with no more than plain signs among them, as words; else null, and it is set as math */
  const INLINE = { qed: '∎', neg: '¬', therefore: '∴', alpha: 'α', theta: 'θ', Delta: 'Δ', ';': ' ', ',': ' ' };
  function wordsOf(l) {
    if (!(l.match(/\\text\{[^{}]*\}/g) || []).some(t => /[A-Za-z’]{3}/.test(t.slice(6)))) return null;
    const s = l.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\([A-Za-z]+|[;,]) ?/g, (m, c) => INLINE[c] || m);
    return /[\\{}_^=<>+→]| - |∝/.test(s) ? null : s.replace(/ +/g, ' ').trim();
  }
  /* how much of a part's height a run of lines asks for: formulas first, words smaller and after */
  const needs = (kind, t, w) => (kind === 'w' ? Math.ceil(t.length / (w / 5.2)) * 0.75 : t.split('\n').reduce((s, l) => s + (/\\(frac|int|lim|sum)/.test(l) ? 2.1 : 1.15), 0));
  function parts(o, ref) {
    const heads = o.parts.map(a => a[0].replace(/\\degree/g, '°')), hx = Math.min(5.4, ...heads.filter(Boolean).map(t => ((W - 16) / o.parts.length - 16) / (0.93 * t.length)));
    const n = o.parts.length, tiles = [];
    tiles.push(sign(o.sign, 8, 8, 30), sign(o.sign, W - 38, 8, 30), Object.assign(text(o.title.replace(/\\degree/g, '°'), 40, 8, W - 80, 32)));
    const x0 = 8, y0 = 42, w = (W - 16 - 5 * (n - 1)) / n, h = 146;
    o.parts.forEach((a, i) => {
      const x = x0 + i * (w + 5), head = heads[i];
      tiles.push(box(x, y0, w, h));
      if (head) tiles.push({ type: 'text', x: r1(x + 2), y: r1(y0 + 2), w: r1(w - 4), h: 22, text: head, nib: r1(hx / 6), xh: 6, fit: false });
      /* formulas are set as math; a line that is all words is set as words, which wrap, in a box of its own */
      const runs = [], top = y0 + (head ? 25 : 2), deep = h - (head ? 27 : 4);
      a[1].split('\n').forEach(l => {
        const m = o.k === 'p' ? wordsOf(l) : l, kind = m === null ? 'm' : 'w', last = runs[runs.length - 1], t = m === null ? l : m;
        if (last && last.kind === kind) last.text += (kind === 'w' ? ' ' : '\n') + t; else runs.push({ kind: kind, text: t });
      });
      const need = runs.map(r => needs(r.kind, r.text, w)), all = need.reduce((s, v) => s + v, 0);
      let y = top;
      runs.forEach((r, k) => { const d = deep * need[k] / all; tiles.push((r.kind === 'w' ? text : math)(r.text, x + 2, y, w - 4, d)); y += d; });
    });
    tiles.push(small(ref, 8, 191, W - 16));
    return page(tiles);
  }

  const PRESETS = window.KIT_PRESETS = window.KIT_PRESETS || [], QUOTES = window.KIT_QUOTES = window.KIT_QUOTES || [];
  works.forEach((w, n) => {
    const L = all[w.id].map((o, i) => [o, i]).sort((a, b) => a[0].at - b[0].at || a[1] - b[1]).map(a => a[0]);
    const group = w.group = (n + 1) + '. ' + w.by + ', ' + w.year;
    let turn = 0;
    L.forEach((o, i) => {
      /* the author, the work and the place in it; then where to find it in Hawking's collection */
      const minkowski = o.where.indexOf('Minkowski') >= 0, head = minkowski || w.id === 'einstein' ? (minkowski ? '' : w.by + ', ') : w.by + ', ' + w.title + ', ';
      const after = /^After /.test(o.where), ref = (after ? 'After ' : '') + head + (after ? o.where.slice(6) : o.where) + ' · In On the Shoulders of Giants, ed. S. Hawking, part ' + (n + 1);
      PRESETS.push({ id: w.id + '-' + (i + 1), name: o.name, group: group, design: o.k === 'q' ? STYLES[TURNS[w.id][turn++ % TURNS[w.id].length]](o.words, w.sign, ref) : parts(o, ref) });
      o.ref = head + o.where;
    });
    w.count = L.length;
    QUOTES.push({ id: 'giants-' + w.id, group: 'On the shoulders of giants', name: w.by + ', ' + w.title, note: 'In the order of the work, from a translation in the public domain.', items: L.filter(o => o.k === 'q').map(o => [o.words, o.ref]) });
  });
  window.KIT_GIANTS = { works: works, entries: all, make: { parts: parts, text: text, math: math, sign: sign, small: small, page: page, box: box, W: W, H: H } };
})();
