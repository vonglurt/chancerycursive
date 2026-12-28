/*
  SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
  Chancery Cursive Practice Kit: the names of the symbols
  Each line: [character, 'common name | other names', 'shorthand other shorthands'].
  Type a shorthand after a backslash, \forall or \all, in any words you letter: the kit writes the sign. The first
  name and the first shorthand are the ones printed on the character map; the other names are in its index too.
  The pen strokes are in letters.js. Electrical parts that Unicode lacks have private codes (U+E000 and up).
*/
window.KIT.symbols = [
  { name: 'Logic and proof', items: [
    ['∀', 'for all | universal quantifier', 'forall all'], ['∃', 'there exists | exists, existential quantifier', 'exists some'], ['∄', 'there does not exist', 'nexists'],
    ['¬', 'not | negation', 'not neg lnot'], ['∧', 'and | conjunction, wedge', 'and land wedge'], ['∨', 'or | disjunction, vee', 'or lor vee'],
    ['⊕', 'exclusive or | xor, direct sum', 'xor oplus'], ['⊼', 'not and | nand', 'nand'], ['⊽', 'not or | nor', 'nor'],
    ['⇒', 'implies | if then', 'implies Rightarrow'], ['⇐', 'is implied by', 'impliedby Leftarrow'], ['⇔', 'if and only if | iff, equivalence', 'iff Leftrightarrow'],
    ['⇏', 'does not imply', 'nimplies nRightarrow'], ['⊢', 'proves | turnstile, yields', 'proves vdash'], ['⊬', 'does not prove', 'nvdash'], ['⊨', 'models | entails, double turnstile', 'models entails vDash'],
    ['⊤', 'true | top, tautology', 'true top'], ['⊥', 'false | bottom, perpendicular', 'false bot perp'], ['↯', 'contradiction | lightning', 'contradiction lightning'],
    ['□', 'necessarily | box', 'box Box'], ['◇', 'possibly | diamond', 'diamond Diamond'], ['≔', 'is defined as', 'defeq coloneqq'],
    ['∴', 'therefore', 'therefore so'], ['∵', 'because', 'because since'], ['∎', 'end of proof | QED, tombstone', 'qed blacksquare square'] ] },
  { name: 'Sets', items: [
    ['∈', 'is an element of | in', 'in'], ['∉', 'is not an element of', 'notin'], ['∋', 'contains as an element', 'ni contains'],
    ['⊂', 'is a subset of', 'subset'], ['⊃', 'is a superset of', 'supset'], ['⊆', 'is a subset of or equal to', 'subseteq'], ['⊇', 'is a superset of or equal to', 'supseteq'], ['⊄', 'is not a subset of', 'nsubset'],
    ['∪', 'union', 'cup union'], ['∩', 'intersection', 'cap intersect'], ['∖', 'set minus | set difference', 'setminus'], ['∅', 'empty set', 'empty emptyset varnothing'],
    ['ℕ', 'natural numbers', 'N'], ['ℤ', 'integers', 'Z'], ['ℚ', 'rational numbers', 'Q'], ['ℝ', 'real numbers', 'R'], ['ℂ', 'complex numbers', 'C'], ['ℙ', 'prime numbers | probability', 'P'] ] },
  { name: 'Relations', items: [
    ['=', 'equals', ''], ['≠', 'does not equal', 'ne neq'], ['≈', 'is approximately', 'approx'], ['∼', 'is similar to', 'sim'], ['≅', 'is congruent to | isomorphic to', 'cong'],
    ['≡', 'is identical to | is congruent modulo', 'equiv'], ['≢', 'is not identical to', 'nequiv'], ['<', 'is less than', 'lt'], ['>', 'is greater than', 'gt'], ['≤', 'is less than or equal to', 'le leq'], ['≥', 'is greater than or equal to', 'ge geq'],
    ['≪', 'is much less than', 'll'], ['≫', 'is much greater than', 'gg'], ['∝', 'is proportional to', 'propto'], ['∣', 'divides', 'mid divides'], ['∤', 'does not divide', 'nmid'] ] },
  { name: 'Operators', items: [
    ['+', 'plus', ''], ['−', 'minus', 'minus'], ['±', 'plus or minus', 'pm'], ['∓', 'minus or plus', 'mp'], ['×', 'times | cross product', 'times'], ['÷', 'divided by', 'div'],
    ['·', 'dot | dot product', 'cdot dot'], ['∘', 'composed with | ring', 'circ compose'], ['⊗', 'tensor product | circled times', 'otimes'], ['⋯', 'centered dots | ellipsis', 'cdots'] ] },
  { name: 'Calculus', items: [
    ['∫', 'integral', 'int'], ['∮', 'closed integral | contour integral', 'oint'], ['∑', 'sum | summation', 'sum'], ['∏', 'product', 'prod'], ['∂', 'partial derivative', 'partial'],
    ['∇', 'nabla | del, gradient', 'nabla del grad'], ['∞', 'infinity', 'infty inf'], ['√', 'square root | radical', 'sqrt'], ['′', 'prime | derivative', 'prime'], ['″', 'double prime | second derivative', 'dprime'],
    ['°', 'degree', 'degree'], ['∠', 'angle | phasor angle', 'angle'] ] },
  { name: 'Arrows and brackets', items: [
    ['→', 'to | implies, right arrow', 'to then rightarrow longrightarrow'], ['←', 'from | left arrow', 'gets leftarrow'], ['↔', 'left and right arrow | if and only if, implies both ways', 'bothways leftrightarrow'], ['↦', 'maps to', 'mapsto'], ['↑', 'up arrow | increases', 'up uparrow'], ['↓', 'down arrow | decreases', 'down downarrow'],
    ['⌊', 'left floor', 'lfloor'], ['⌋', 'right floor', 'rfloor'], ['⌈', 'left ceiling', 'lceil'], ['⌉', 'right ceiling', 'rceil'], ['⟨', 'left angle bracket', 'langle'], ['⟩', 'right angle bracket', 'rangle'], ['‖', 'norm | parallel', 'norm parallel lVert rVert'] ] },
  { name: 'Astronomy', items: [
    ['☉', 'sun', 'sun'], ['☽', 'moon | first quarter moon', 'moon'], ['☾', 'waning moon | last quarter moon', 'lastmoon'], ['☿', 'Mercury', 'mercury'], ['♀', 'Venus', 'venus'], ['♁', 'Earth', 'terra'], ['♂', 'Mars', 'mars'],
    ['♃', 'Jupiter', 'jupiter'], ['♄', 'Saturn', 'saturn'], ['☄', 'comet', 'comet'], ['☆', 'star', 'star'], ['☌', 'conjunction', 'conjunction'], ['☍', 'opposition', 'opposition'], ['☊', 'ascending node', 'ascnode'], ['\ue025', 'orbit | ellipse and its focus', 'orbit'] ] },
  { name: 'Geometry, music and quanta', items: [
    ['△', 'triangle', 'triangle'], ['○', 'circle', 'circle'], ['∟', 'right angle', 'rightangle'], ['∡', 'measured angle', 'measuredangle'], ['⌒', 'arc', 'arc'], ['⟂', 'is perpendicular to', 'perpto'], ['∶', 'is to | ratio', 'ratio'], ['∷', 'as | proportion', 'as propor'],
    ['\ue020', 'tetrahedron | regular solid of 4 faces', 'tetrahedron'], ['\ue021', 'cube | regular solid of 6 faces', 'cube'], ['\ue022', 'octahedron | regular solid of 8 faces', 'octahedron'], ['\ue023', 'dodecahedron | regular solid of 12 faces', 'dodecahedron'], ['\ue024', 'icosahedron | regular solid of 20 faces', 'icosahedron'],
    ['ℏ', 'reduced Planck constant | h-bar', 'hbar'], ['ħ', 'h with stroke', 'hstroke'], ['ℓ', 'script l | length', 'ell'], ['♭', 'flat', 'flat'], ['♯', 'sharp', 'sharp'] ] },
  { name: 'Electrical parts', items: [
    ['\ue000', 'wire', 'wire'], ['\ue001', 'resistor', 'resistor'], ['\ue002', 'capacitor', 'capacitor'], ['\ue003', 'inductor | coil', 'inductor coil'], ['\ue004', 'diode', 'diode'], ['\ue005', 'light-emitting diode | LED', 'led'],
    ['\ue006', 'battery | cell', 'battery cell'], ['\ue007', 'switch', 'switch'], ['\ue008', 'AC source', 'acsource'], ['\ue009', 'voltage source | DC source', 'vsource'], ['\ue00a', 'current source', 'isource'],
    ['\ue00b', 'lamp', 'lamp'], ['⏛', 'fuse', 'fuse'], ['\ue00c', 'transistor | NPN transistor', 'transistor npn'], ['\ue00d', 'op amp | operational amplifier', 'opamp'], ['⏚', 'ground | earth', 'ground earth'] ] },
  { name: 'Logic gates and signals', items: [
    ['\ue010', 'AND gate', 'andgate'], ['\ue011', 'OR gate', 'orgate'], ['\ue012', 'NOT gate | inverter', 'notgate'], ['\ue013', 'NAND gate', 'nandgate'], ['\ue014', 'NOR gate', 'norgate'], ['\ue015', 'XOR gate', 'xorgate'],
    ['∿', 'sine wave | alternating current', 'sine ac'], ['⎓', 'direct current', 'dc'], ['⎍', 'square wave | pulse', 'pulse'], ['Ω', 'ohm | capital omega, resistance', 'Omega ohm'], ['℧', 'mho | siemens, conductance', 'mho'], ['μ', 'micro | mu', 'mu micro'] ] },
  { name: 'Greek small letters', items: [['α', 'alpha'], ['β', 'beta'], ['γ', 'gamma'], ['δ', 'delta'], ['ε', 'epsilon', 'epsilon varepsilon'], ['ζ', 'zeta'], ['η', 'eta'], ['θ', 'theta', 'theta vartheta'], ['ι', 'iota'], ['κ', 'kappa'], ['λ', 'lambda'],
    ['ν', 'nu'], ['ξ', 'xi'], ['ο', 'omicron'], ['π', 'pi'], ['ρ', 'rho', 'rho varrho'], ['σ', 'sigma'], ['ς', 'final sigma', 'varsigma'], ['τ', 'tau'], ['υ', 'upsilon'], ['φ', 'phi', 'phi varphi'], ['χ', 'chi'], ['ψ', 'psi'], ['ω', 'omega']] },
  { name: 'Greek capitals', items: ['Γ Gamma', 'Δ Delta', 'Θ Theta', 'Λ Lambda', 'Ξ Xi', 'Π Pi', 'Σ Sigma', 'Υ Upsilon', 'Φ Phi', 'Ψ Psi'].map(s => [s[0], 'capital ' + s.slice(2).toLowerCase(), s.slice(2)]) }
].map(g => ({ name: g.name, items: g.items.map(a => {
  const n = a[1].split(' | ');
  return { ch: a[0], name: n[0], also: n[1] ? n[1].split(', ') : [], keys: (a[2] == null ? a[1] : a[2]).split(' ').filter(Boolean) };
}) }));
/* shorthand -> character */
window.KIT.shorthand = {};
window.KIT.symbols.forEach(g => g.items.forEach(s => s.keys.forEach(k => { window.KIT.shorthand[k] = s.ch; })));
