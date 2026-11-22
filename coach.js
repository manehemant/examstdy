/*
 * Study coach: the logic behind hints, wrong-answer explanations, spaced review,
 * the daily goal and streak, badges and the personal study plan. Shared by the
 * page (script.js), the build (build-bank.js, which checks that every code it
 * writes has a template here) and the tests, so all three agree.
 *
 * Everything here is pure: functions take the saved data and "today" and
 * return results; script.js does the storage and the drawing.
 *
 * Dates are local calendar days written "YYYY-MM-DD". Day arithmetic works on
 * the calendar (via UTC on the date's own numbers), never on 24-hour steps, so
 * a 23- or 25-hour day at a daylight-saving change can't skip or repeat a day.
 */
(function (root) {
  "use strict";

  // ── Hints (before answering) ──────────────────────────────
  // Short strategy prompts that never give the answer. The data stores a code
  // per question (see build-bank.js); questions without one use their topic's.

  const HINTS = {
    // Math
    "lin-undo": "Undo the operations in reverse order: first the number added or subtracted, then the multiplication.",
    "lin-paren": "Divide both sides by the number outside the parentheses first, then finish solving for x.",
    "lin-both": "Collect the x-terms on one side and the plain numbers on the other, then divide.",
    "lin-frac": "Undo the addition or subtraction first. Then multiply both sides to clear the fraction.",
    "slope": "Slope = (change in y) ÷ (change in x). Subtract in the same order on the top and the bottom.",
    "yint": "The y-intercept is where the line crosses the y-axis, so set x = 0 and solve for y.",
    "perp": "Perpendicular slopes are negative reciprocals: flip the fraction and change the sign.",
    "rect-area": "Area of a rectangle = length × width.",
    "rect-perim": "Perimeter is the distance all the way around: add all four sides.",
    "square": "All four sides of a square are equal. Find one side first.",
    "tri-area": "Area of a triangle = ½ × base × height.",
    "tri-angles": "The three angles of a triangle add up to 180°.",
    "circle-area": "Area of a circle = πr². Square the radius.",
    "circle-circ": "Circumference = 2πr (or π times the diameter).",
    "pyth": "In a right triangle, leg² + leg² = hypotenuse². Square both legs, add, then take the square root.",
    "comp-supp": "Complementary angles add up to 90°; supplementary angles add up to 180°.",
    "cube": "A cube has 6 equal square faces. Volume uses s³; surface area adds up all 6 faces.",
    "pct-of": "\"Percent of\" means multiply: turn the percent into a decimal first.",
    "pct-what": "Divide the part by the whole, then turn the decimal into a percent.",
    "pct-change": "Percent change = (amount of change ÷ original value) × 100.",
    "pct-discount": "Find the amount of the discount or tax first, then subtract or add it.",
    "pct-compound": "Each year's growth is on the new total, so multiply by (1 + rate) once per year.",
    "fn-eval": "Replace every x with the given number, then follow the order of operations.",
    "fn-solve": "Set the expression equal to the given output and solve for the input.",
    "fn-comp": "Work from the inside out: find the inner function's value first.",
    "fn-abs": "Work out the inside first. The absolute value is that number's distance from 0.",
    "quad-factor": "Find two numbers that multiply to the constant and add to the x-coefficient.",
    "quad-vertex": "The vertex's x-coordinate is −b/(2a). Substitute it to get y.",
    "quad-sum": "For ax² + bx + c = 0, the sum of the solutions is −b/a and the product is c/a.",
    "quad-sqrt": "A positive number has two square roots: one positive, one negative.",
    "sys": "Add or subtract the equations so that one variable cancels.",
    "sys-words": "Write one equation for each fact, then combine them so one unknown cancels.",
    "prob": "Probability = favorable outcomes ÷ all equally likely outcomes. Count both carefully.",
    "prob-indep": "For independent events, multiply the probabilities of each event.",
    "prob-cards": "A standard deck has 52 cards: 4 suits of 13, 26 red, 12 face cards.",
    "prob-noreplace": "Without replacement, the second draw has one fewer item in total, and maybe one fewer of the kind you want.",
    "prob-complement": "\"At least one\" is often easiest as 1 − P(none).",
    "prob-cond": "Only the group the person is chosen from counts: divide by the number in that group, not by everyone.",
    "exp-mult": "Same base, multiplying: add the exponents.",
    "exp-div": "Same base, dividing: subtract the exponents.",
    "exp-pow": "A power raised to a power: multiply the exponents.",
    "exp-solve": "Write both sides as powers of the same base, then set the exponents equal.",
    "exp-zero": "Any nonzero number to the power 0 equals 1.",
    "exp-frac": "A fractional exponent m/n means: take the nth root, then raise to the mth power.",
    "exp-sci": "Multiply the decimal parts and add the powers of 10, then adjust so the decimal part is between 1 and 10.",
    "stat-mean": "Mean = sum of the values ÷ how many values there are.",
    "stat-median": "Put the numbers in order first; the median is the middle one.",
    "stat-range": "Range = largest value − smallest value.",
    "stat-mode": "The mode is the value that appears most often.",
    "alg-like": "Only like terms combine: x-terms with x-terms, y-terms with y-terms.",
    "alg-dist": "Multiply the number outside the parentheses by every term inside.",
    "alg-mono": "Multiply the coefficients, then add the exponents of x.",
    "alg-foil": "Multiply every term in the first parentheses by every term in the second (First, Outer, Inner, Last).",
    "ratio-parts": "Add the parts of the ratio to find how many equal parts make up the total.",
    "ratio-rate": "Find the cost of one unit first, then scale up.",
    "arith-order": "Order of operations: parentheses, exponents, multiplication and division, then addition and subtraction.",
    "arith-abs": "The absolute value of a number is its distance from 0, so it's never negative.",
    "arith-signs": "Multiply first. Two negatives make a positive; one negative makes a negative.",
    "arith-frac": "To divide by a fraction, multiply by its reciprocal.",
    "arith-negsq": "The exponent applies only to what it touches: −3² is −(3²), but (−3)² is 9.",
    "num-gcf": "List the prime factors of both numbers and multiply the ones they share.",
    "num-lcm": "Use each prime factor the greatest number of times it appears in either number.",
    "num-prime": "A prime has exactly two factors. Test small primes (2, 3, 5, 7) as divisors.",
    "num-units": "Units digits of powers repeat in a cycle. Find the cycle, then where the exponent falls in it.",
    "num-count": "Find the first and last multiples in the range, then count how many steps fit between them.",
    "num-rem": "Find the largest multiple of the divisor that fits, then subtract.",
    "geo-similar": "If lengths scale by k, areas scale by k² and volumes by k³.",
    "geo-arc": "An arc is a fraction of the circle: (central angle ÷ 360) × circumference.",
    "geo-dist": "Distance between points = √((change in x)² + (change in y)²), the Pythagorean theorem on a grid.",
    "geo-cyl": "Volume of a cylinder = πr²h: the area of the circular base times the height.",
    "geo-polygon": "The interior angles of an n-sided polygon add up to (n − 2) × 180°.",
    "xint": "Where a graph crosses the x-axis, y = 0. Substitute 0 for y and solve.",
    "trap": "Area of a trapezoid = ½ × (sum of the two parallel sides) × height.",
    "box": "Volume of a rectangular box = length × width × height.",
    "pct-whole": "Write part = percent × whole, with the percent as a decimal, and solve for the whole.",
    "fn-linear": "Find the slope from the two known values first, then work back to x = 0.",
    "sys-combo": "Look for a way to add or subtract the equations that gives exactly the expression asked for.",
    "prob-dice": "Two dice have 6 × 6 = 36 equally likely outcomes. Count the pairs that work.",
    "prob-not": "The probability that something doesn't happen = 1 − the probability that it does.",
    "exp-neg": "A negative exponent means a reciprocal: a^(−n) = 1/aⁿ.",
    "exp-rules": "Multiplying powers of the same base adds exponents; dividing subtracts them.",
    "stat-mean-missing": "Mean × number of values = total. Subtract the values you know from the total.",
    "stat-median-even": "With an even number of values, the median is the mean of the two middle values.",
    "alg-sub": "Substitute each value in parentheses, then follow the order of operations.",
    "rate-speed": "Speed = distance ÷ time.",
    "proportion": "Multiply both sides by the number under x to get x by itself.",
    "scale": "Multiply the map distance by the number of miles one inch stands for.",
    "frac-add": "Rewrite both fractions with a common denominator, then add the numerators.",
    "dec-mult": "Multiply as if there were no decimal point, then put back as many decimal places as the factors had.",
    // 2026-10: specific hints for the hand-written questions (questions.js),
    // which used to fall back to their topic's hint.
    "consecutive": "Call the smaller integer n; the next one is n + 1. Write one equation for their sum.",
    "frac-dec": "Write the decimal as a fraction over 100, then reduce it to lowest terms.",
    "slope-std": "Solve the equation for y. The slope is the number multiplying x.",
    "point-line": "Substitute each point's x-value into the equation and check whether you get its y-value.",
    "pow-value": "The exponent tells how many times the base is used as a factor.",
    "sqrt-eq": "Square both sides to undo the square root, then solve the equation that's left.",
    "pct-successive": "Apply each percent change in turn: multiply by (1 + rate) for an increase and by (1 − rate) for a decrease.",
    "alg-identity": "Use a pattern: (a + b)² = a² + 2ab + b², and a² − b² = (a + b)(a − b).",
    "abs-eq": "An absolute value equation splits in two: the expression inside equals the number, or it equals the number's opposite.",
    "ineq-int": "Solve each inequality for x, then count the whole numbers that make both true.",
    "ineq-flip": "When you multiply or divide both sides of an inequality by a negative number, flip the inequality sign.",
    "disc": "A quadratic ax² + bx + c = 0 has exactly one solution when b² − 4ac = 0.",
    // Writing
    "sv": "Find the subject of the verb. Skip any phrase between them, then ask: singular or plural?",
    "sv-neither": "With either/or and neither/nor, the verb agrees with the subject closest to it.",
    "pron-case": "Try the pronoun on its own (\"to ___\"). After a preposition, use an object pronoun.",
    "homophone": "Expand any contraction (it's = it is, they're = they are) and see whether it still makes sense.",
    "word-pair": "These words are often confused. Decide which part of speech or meaning the sentence needs.",
    "comparison": "Ask what job the missing word does: is the sentence comparing two things, or saying when something happens?",
    "modal": "Decide whether the sentence is about the past or the present, then check which verb forms can follow a word like could, would or should.",
    "punct-intro": "Find where the introductory phrase ends and the main sentence begins.",
    "punct-semi": "A semicolon needs a complete sentence on each side.",
    "punct-colon": "A colon must come after a complete sentence.",
    "punct-apos": "Decide who owns what, and whether there is one owner or several.",
    "punct-list": "List items are separated by commas, and nothing separates a verb from what it introduces.",
    "punct-appos": "Extra information in the middle of a sentence needs the same mark at both ends.",
    "punct-quote": "In American English, periods and commas go inside the closing quotation mark.",
    "punct-splice": "Check whether each side could stand alone as a sentence.",
    "punct-adverb": "Words like however and therefore don't join sentences on their own: check what comes before them.",
    "punct-series": "When list items already contain commas, the items themselves are separated by semicolons.",
    "punct-subj-verb": "Don't put punctuation between a subject and its verb, or between a verb and its object.",
    "wc-tone": "Decide whether the sentence is positive or negative, then use its details to predict the exact meaning before looking.",
    "wc-form": "The blank comes right before a noun. What part of speech describes a noun?",
    "wc-precise": "Predict a word that fits the sentence's meaning, then match it to a choice.",
    // Was "parallel", which the geometry hint of the same name below overrode (2026-10 audit).
    "parallel-form": "Every item in a list should have the same grammatical form.",
    "combine": "Look for a way to join the ideas without a run-on or a comma splice.",
    "modifier": "An opening phrase describes whatever comes right after the comma. Who is doing it?",
    "transition": "Name the relationship between the sentences first (contrast, cause and effect, an example, or a sequence in time). Choose the word that signals it.",
    "faulty-comp": "Make sure the sentence compares like with like: a thing with a thing, not a thing with a person.",
    "concise": "If two choices say the same thing, the shorter clear one is usually better.",
    "redundant": "Look for words that repeat a meaning another word already gives.",
    "redundant-context": "Read the whole text: is any part of a choice already said somewhere else?",
    "double-neg": "Words like hardly and barely already act as negatives.",
    "synthesis": "Read the goal first. Pick the choice that does exactly that job, even if other choices are also true.",
    "register": "Notice the text's tone. Formal writing avoids slang and casual phrases.",
    "pron-agree": "Find the noun the pronoun stands for. Is it singular or plural?",
    "tense": "Look for a word that sets the time (yesterday, next week) and match the verb's tense to it.",
    "fragment": "A complete sentence needs a subject and a verb, and it must express a complete thought on its own.",
    "topic-sentence": "Read the rest of the text first. The opening sentence should state the idea the rest develops.",
    // Phase 2C: figures, data displays and new reading types
    "xt-respond": "Decide first whether Text 2 agrees, disagrees, or agrees only in part. Then find the choice that gives Text 2's own reason.",
    "xt-relate": "Ask what Text 2 does to the explanation in Text 1: support it, challenge it, or limit where it applies?",
    "xt-differ": "Write down, in a few words, what each researcher thinks caused the change. The right choice matches both.",
    "xt-common": "Look for what both texts take for granted, not either researcher's explanation.",
    "ev-support": "Restate the hypothesis as \"more of one thing goes with more (or less) of another\". The right finding links those same two things in that direction.",
    "ev-weaken": "A finding weakens a hypothesis when it links the same two things in the opposite direction.",
    "ev-quote": "Name the trait in the claim, then find the quotation that shows it in action, not one that only mentions the character.",
    "ev-data": "Check every choice against the numbers first; then keep the true one that shows exactly what the claim says.",
    "ext-angle": "An exterior angle of a triangle equals the sum of the two interior angles that aren't next to it.",
    "iso": "Tick marks show equal sides. The angles opposite equal sides are equal too.",
    "trig": "SOH CAH TOA: sine = opposite ÷ hypotenuse, cosine = adjacent ÷ hypotenuse, tangent = opposite ÷ adjacent, measured from the angle asked about.",
    "parallel": "Where a line crosses parallel lines, the acute angles are all equal, the obtuse angles are all equal, and an acute and an obtuse angle add up to 180°.",
    "zigzag": "Draw a line through the corner point, parallel to the other two lines, and look for alternate interior angles.",
    "inscribed": "An inscribed angle is half the central angle that cuts off the same arc.",
    "chord": "A perpendicular from the center cuts a chord in half. Use the right triangle it makes with a radius.",
    "sector": "A sector is a fraction of the circle: (central angle ÷ 360) × πr².",
    "l-shape": "Find the area of the whole rectangle, then take away the missing corner.",
    "l-perim": "Slide the inner sides of the missing corner outward. Which rectangle's perimeter do you get?",
    "shaded": "Shaded area = area of the outer shape − area of the inner shape.",
    "line-eq": "Read the y-intercept where the line crosses the y-axis, then find the slope from two points with whole-number coordinates.",
    "sys-graph": "The solution of a system of two equations is the point where their graphs cross.",
    "shift": "Adding a number to f(x) moves the graph up or down; its slope stays the same.",
    "par-vertex": "Find the vertex (h, k) and whether the parabola opens up or down: y = a(x − h)² + k.",
    "par-roots": "Where the parabola crosses the x-axis at r and s, the factors are (x − r) and (x − s).",
    "par-minmax": "The minimum or maximum value of a quadratic function is the y-coordinate of its vertex.",
    "par-count": "Picture the horizontal line y = c. How many times does it meet the parabola?",
    "par-shift": "f(x − c) moves a graph c units to the right; adding d to it moves the graph d units up.",
    "scat-predict": "Go up from the x-value to the line of best fit, then across to the y-axis. Use the line, not the dots.",
    "scat-eq": "Read where the line crosses the y-axis, then how much it rises or falls for each unit to the right.",
    "scat-slope": "Slope = the change in the predicted y for each increase of 1 in x, in the units on the axes.",
    "scat-resid": "Actual value − predicted value: read the point, then the line at the same x.",
    "scat-count": "Compare each dot with the line directly above or below it.",
    "scat-assoc": "Does the cloud of points rise or fall from left to right, and does it follow a straight line?",
    "scat-extend": "Write the line's equation from two points on it, then substitute the new value.",
    "bar-read": "Read each bar's height carefully against the gridlines.",
    "hist-read": "In a histogram, each bar's height is how many there are. Add the bars that match.",
    "hist-mean": "Mean = (each value × how many have it, all added up) ÷ the total count.",
    "tw-read": "Find the right row and the right column; the number where they meet is the count.",
    "tw-missing": "Use a row or column total to find the missing entry first.",
    // 2026-11-20 SAT Math new families: hints (math-new/*.js; reports/content/2026-11-20-math-quality-audit.md). BEGIN
    "mn-lin-model": "Find the rate first: the change in the output ÷ the change in the input between the two readings. Then work back to the starting value.",
    "mn-lin-interp": "In a linear model, the number multiplied by the input is a rate (change per unit), and the constant is the value when the input is 0.",
    "mn-ineq-context": "Write total = starting amount + rate × number, compare it with the limit, then round so the condition still holds.",
    "mn-ineq-compare": "Write each option's cost as an expression in the same variable, then solve the inequality that says one costs less.",
    "mn-ineq-system": "Write one inequality for the number of items and one for the total amount. \"At most\" is ≤ and \"at least\" is ≥.",
    "mn-sys-param": "Compare coefficients. Parallel lines (no solution) have proportional x- and y-coefficients; the same line (infinitely many) also has proportional constants.",
    "mn-sys-context": "Give each unknown a letter, write one equation for each fact, then eliminate a variable.",
    "mn-lin-count": "Simplify both sides. Matching variable terms with different constants: no solution. Identical sides: infinitely many.",
    "mn-lin-table": "Slope = change in output ÷ change in input between two rows or two grid points; check how far apart the inputs are, since the rows may not be evenly spaced.",
    "mn-formula": "Undo the operations on the variable you want in reverse order, doing the same to both sides.",
    "mn-abs": "|E| ≤ t means −t ≤ E ≤ t, and |E| = c means E = c or E = −c.",
    "mn-lines": "Parallel lines share a slope; perpendicular slopes are negative reciprocals. Use the given point to find the intercept.",
    "mn-exp-model": "A constant percent change per period means multiplying by the same factor once per period; the exponent counts periods, so express time in the period's unit.",
    "mn-lin-vs-exp": "Equal differences between consecutive values mean linear; equal ratios (a constant percent change) mean exponential.",
    "mn-quad-model": "The vertex gives the greatest or least value; setting the expression equal to 0 gives when the height reaches 0.",
    "mn-nonlin-system": "Set the two expressions for y equal and solve; a discriminant of 0 means the graphs meet at exactly one point.",
    "mn-disc": "Look at b² − 4ac: positive means two real solutions, zero means one, negative means none.",
    "mn-complete-square": "Take half the coefficient of x, square it, then add and subtract that amount (factor out the leading coefficient first).",
    "mn-equiv": "Factor first; only common factors cancel. To add fractions, rewrite them over a common denominator.",
    "mn-zeros": "x − r is a factor of a polynomial exactly when the polynomial's value at r is 0.",
    "mn-rad": "Isolate the radical or clear the denominators, solve, then check every answer in the original equation.",
    "mn-transform": "f(x − h) shifts a graph right by h, a·f(x) stretches it vertically (and reflects it if a < 0), and adding k shifts it up; apply the outside changes in order.",
    "mn-fn-notation": "Substitute with parentheses, and for f(g(x)) evaluate the inner function first.",
    "mn-moe": "Compute the estimate plus and minus the margin of error and ask which population was sampled; the margin of error shrinks with the square root of the sample size.",
    "mn-study": "Ask two questions: Was the sample chosen at random? Were the treatments assigned at random?",
    "mn-spread": "The mean is pulled by extreme values; the median depends only on the middle. Standard deviation measures the typical distance of the values from their own mean.",
    "mn-rates": "Write each rate as a fraction with units and multiply so that the units you don't want cancel.",
    "mn-pct2": "Each percent change multiplies by a factor (1 + r or 1 − r). To undo a change, divide by its factor.",
    "mn-ratio": "Write each amount as a number of parts times one unknown; when two ratios share a quantity, rewrite them so that quantity has the same number of parts.",
    "mn-circle-eq": "In (x − h)² + (y − k)² = r², the center is (h, k) and the radius is r. Complete the square, or use the distance and midpoint formulas, to reach that form.",
    "mn-radians": "Arc length is rθ and sector area is (1/2)r²θ with θ in radians; π radians is a half turn, so convert degrees first, or use the fraction of the full circle.",
    "mn-trig": "Sketch the right triangle from the given ratio and find the missing side with the Pythagorean theorem; for acute angles, sin A = cos B exactly when A and B are complementary.",
    "mn-volume": "Write the volume formula for each solid (cone, sphere, cylinder) and solve it for the unknown dimension; for similar solids, volume scales with the cube of the length ratio.",
    "mn-special-rt": "30°-60°-90°: sides in the ratio 1 : √3 : 2. 45°-45°-90°: sides in the ratio 1 : 1 : √2.",
    "mn-similar": "Similar triangles have proportional matching sides; compare whole sides with whole sides.",
    "mn-boxplot": "Read the five-number summary from the plot. Each of the four parts holds about a quarter of the values, whatever its length.",
    "mn-lin-meet": "Write each quantity as start ± rate × time and set the two expressions equal; for \"more than\" or \"less than\", solve that inequality and take the next whole number.",
    "mn-cond-prob": "\"Given that\" names the group the choice is made from; that group's size goes in the denominator.",
    "mn-prob2": "Probability = favorable outcomes ÷ all equally likely outcomes. Update both counts when items are removed or added; expected count = trials × probability.",
    "mn-scat-model": "A residual is the actual value minus the value the model predicts: read the point's coordinates, then substitute its x-value into the model.",
    // 2026-11-20 SAT Math new families: hints END
  };

  // Fallback hint per topic (reading, hand-written and anything without a code).
  const TOPIC_HINTS = {
    "main-idea": "Ask what the whole passage is about, not just one sentence. The right answer covers all of it.",
    "vocabulary": "Cover the choices and put your own word in place of the one asked about, then find the closest match.",
    "detail": "Find the sentence the question points to. The right answer is stated there, often in other words.",
    "inference": "Pick the choice the passage supports most directly. Avoid choices that go further than the text.",
    "purpose": "Ask what this part does for the passage: introduce, explain, contrast or conclude?",
    "tone": "Look at the emotionally loaded words. What attitude do they show?",
    "grammar": HINTS.sv,
    "punctuation": HINTS["punct-splice"],
    "word-choice": HINTS["wc-precise"],
    "structure": HINTS.combine,
    "style": HINTS.concise,
    "transitions": HINTS.transition,
    "synthesis": HINTS.synthesis,
    "linear-equations": "Isolate x: undo additions and subtractions first, then multiplication and division.",
    "geometry": "Sketch the figure, label what you know and write down the formula you need.",
    "percentages": "Turn percents into decimals. \"Of\" means multiply.",
    "functions": "Substitute the input for x everywhere, then simplify step by step.",
    "ratios": "Turn the ratio into parts and find the size of one part.",
    "algebra": "Distribute first, then combine like terms.",
    "statistics": "Mean, median, mode and range each have their own recipe. Which one is asked for?",
    "exponents": "Same base: multiplying adds exponents, dividing subtracts, a power of a power multiplies.",
    "arithmetic": "Follow the order of operations carefully, and watch the signs.",
    "numbers": "Break the numbers into prime factors.",
    "systems": "Use substitution or elimination so one variable disappears.",
    "quadratics": "Try factoring first. Remember that a quadratic usually has two solutions.",
    "probability": "Probability = favorable outcomes ÷ total outcomes.",
    "cross-text": "Pin down each author's position in a few words first. Then ask: does Text 2 agree, disagree, or agree only in part?",
    "evidence-text": "Say exactly what the claim or hypothesis states, then find the choice that shows that and nothing else.",
    "evidence-data": "Check every choice against the numbers first; then keep the true one that shows exactly what the claim says.",
    "geo-figures": "Mark every given length and angle on the figure, then look for triangles, parallel lines or radii that connect them.",
    "line-graphs": "Find two points where the line crosses grid corners exactly, then read the slope and the y-intercept.",
    "parabola-graphs": "Start with the vertex and the direction the parabola opens.",
    "scatterplots": "Use the line of best fit, not the individual dots, for predictions.",
    "data-displays": "Read the values from the gridlines first, then do the arithmetic.",
    "two-way-tables": "Find the group the person is chosen from. Its total goes on the bottom of the fraction.",
    "linear-functions": "A linear function changes by the same amount for each step in x. Put the input in for x, or undo the rule to find the input.",
  };

  // ── Why a wrong choice is wrong (after answering) ─────────
  // A code is only written where the build knows exactly how the distractor was
  // made, so each sentence below is true of every choice that carries it.
  // "{opt}" is replaced with the choice's own text. A function receives the
  // choice text and returns the sentence, or "" to show nothing.

  function smallestFactor(n) {
    for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
    return 0;
  }

  const RATIONALES = {
    // 2026-11-20 Math quality audit (fix 5): named errors that replace "one more / one less" fillers
    "lin-undo-sign": "This undoes the constant the wrong way: it adds the number that should be subtracted (or the reverse) before dividing.",
    "lin-nodiv": "This undoes the constant but never divides by the coefficient of x.",
    "lin-add-x": "This adds the x-terms from the two sides instead of subtracting one from the other.",
    "slope-rise": "This is the rise, the change in y, without dividing by the run, the change in x.",
    "yint-xint": "This is where the line crosses the x-axis (set y = 0), not the y-axis.",
    "yint-slope": "This is the slope of the line, not its y-intercept.",
    "fn-swap": "This multiplies the input by the constant and adds the coefficient: the two numbers are swapped.",
    "fn-drop-const": "This leaves out the constant term of the function.",
    "fn-square-coef": "This squares the coefficient together with the input; only the input is squared.",
    "fn-neg-square": "This keeps the minus sign after squaring a negative input; a negative number squared is positive.",
    "comp-mult": "This multiplies f(x) by g(x); f(g(x)) means putting g(x) into f.",
    "fn-nosquare": "This puts g(x) into f but forgets to square it.",
    "sys-diff": "This is the difference of the two numbers, which the question gives, not the larger number.",
    "sys-half-sum": "This halves the sum, which is the average of the two numbers, not the larger one.",
    "exp-divide": "This divides the result by the base once instead of finding how many times the base is multiplied.",
    "exp-base-times": "This multiplies the base by the exponent instead of raising it to that power.",
    "exp-sign": "This moves a term across the equals sign without changing its sign.",
    "exp-nodiv": "This collects the terms but never divides by the coefficient of x.",
    "pyth-product": "This multiplies the two legs; the hypotenuse comes from adding their squares and taking the square root.",
    // Phase 2C: figures and data displays
    "ext-interior": "This is the triangle's interior angle at C, not the angle asked for.",
    "iso-nohalf": "This is the two equal base angles together; each one is half of it.",
    "trig-o-h": "This is the opposite side ÷ the hypotenuse, which is the sine.",
    "trig-a-h": "This is the adjacent side ÷ the hypotenuse, which is the cosine.",
    "trig-o-a": "This is the opposite side ÷ the adjacent side, which is the tangent.",
    "trig-a-o": "This is the adjacent side ÷ the opposite side, the tangent turned upside down.",
    "trig-h-o": "This is the hypotenuse ÷ the opposite side, the sine turned upside down.",
    "trig-h-a": "This is the hypotenuse ÷ the adjacent side, the cosine turned upside down.",
    "par-supp": "The two marked angles are both acute or both obtuse, so they are equal; they don't add up to 180°.",
    "par-equal": "One marked angle is acute and the other is obtuse, so they add up to 180°; they aren't equal.",
    "arc-pi-r": "This uses πr for the whole circumference; the circumference is 2πr.",
    "insc-central": "This is the central angle; an inscribed angle that cuts off the same arc is half of it.",
    "chord-half": "This is only half the chord: the perpendicular from the center cuts the chord into two equal parts.",
    "sector-arc": "This is the length of the arc, not the area of the sector.",
    "sector-whole": "This is the area of the whole circle, not the shaded sector.",
    "l-noremove": "This is the area of the whole rectangle, without taking away the missing corner.",
    "l-perim-sub": "This subtracts the cut-out sides, but the two inner sides of the corner add back exactly as much length as was removed.",
    "circ-r-side": "This uses the square's side as the circle's radius; the radius is half the side.",
    "circ-diam-area": "This uses π times the diameter, which is the circumference, instead of πr² for the circle's area.",
    "line-slope-sign": "This line slants the other way: its slope has the opposite sign.",
    "line-int-sign": "This line crosses the y-axis on the other side of the origin: its y-intercept has the wrong sign.",
    "line-recip": "This slope is upside down: it is run ÷ rise instead of rise ÷ run.",
    "line-swap": "This swaps the slope and the y-intercept.",
    "sys-yint": "This is where one of the lines crosses the y-axis, not where the two lines meet.",
    "shift-sign": "This moves the graph in the wrong direction.",
    "shift-slope": "This changes the slope; adding a number to f(x) only moves the graph up or down.",
    "par-open": "This parabola opens the other way: the sign of the number in front decides whether it opens up or down.",
    "vx-sign": "This puts the vertex on the other side of the y-axis: y = a(x − h)² + k has its vertex at x = h.",
    "vy-sign": "This puts the vertex on the other side of the x-axis: the number added at the end is the vertex's y-coordinate.",
    "scat-point": "This is a nearby data point's actual value; a prediction comes from the line of best fit.",
    "slope-dir": "This has the direction of the change backward: the line slopes the other way.",
    "slope-not-int": "This describes the y-intercept, the value when x is 0, but the number given is the slope.",
    "resid-actual": "This is the actual value at point P, not its difference from the prediction.",
    "resid-pred": "This is the predicted value, not the difference between the actual and predicted values.",
    "scat-below": "This counts the points below the line.",
    "bar-sum": "This adds the two values; \"how many more\" means subtract.",
    "mean-median": "This is the median (the middle value), not the mean.",
    "mean-range": "This is the range (largest minus smallest), not the mean.",
    "pct-count": "This is the value itself, not its share of the total.",
    "pct-rest": "This is the share of all the other bars together, not of this one.",
    "pct-part-part": "This compares the value with the rest instead of with the total.",
    "pct-base": "This divides the change by the new value; percent change divides by the original value.",
    "hist-strict": "This leaves out the bar for the boundary value itself, which \"at least\" or \"at most\" includes.",
    "hist-mode": "This is the mode (the value with the tallest bar), not the median.",
    "hist-midaxis": "This is the middle of the horizontal axis; the median is the middle of the data.",
    "hist-mean-counts": "This averages the bar heights; the mean has to weight each value by how often it occurs.",
    "hist-mean-values": "This averages the values on the axis without weighting each by how often it occurs.",
    "hist-mode-bin": "This is the interval with the tallest bar, not the one that holds the middle value.",
    "tw-one-group": "This divides by one group's total; the person is chosen from everyone surveyed.",
    "tw-group-share": "This is the share of the whole table in one group, not the probability asked for.",
    "tw-whole": "This divides by everyone surveyed; only the group the person is chosen from counts.",
    "tw-wrong-group": "This divides by the total of the wrong group.",
    "tw-complement": "This is the probability of the other outcomes in that group.",
    // Math: general
    "neg": "This has the right size but the wrong sign.",
    "lin-divfirst": "This divides before undoing the number that was added or subtracted.",
    "lin-early": "This is the value of the whole expression in parentheses, not of x. One more step is needed.",
    "slope-sign": "This has the wrong sign, which happens when the y-values and x-values are subtracted in different orders.",
    "slope-run": "This is the change in x (the run), not rise ÷ run.",
    "yint-c": "This is the constant on the right side; you still need to divide by the coefficient of y.",
    "perp-same": "This line has the same slope, so it is parallel, not perpendicular.",
    "perp-sign": "This only changes the sign; a perpendicular slope is also the reciprocal.",
    "perp-recip": "This takes the reciprocal but keeps the sign; perpendicular slopes have opposite signs.",
    "perim-not-area": "This is the perimeter, not the area.",
    "area-not-perim": "This is the area, not the perimeter.",
    "add-sides": "This adds the length and width; area multiplies them.",
    "half-perim": "This counts each side only once; a rectangle has two lengths and two widths.",
    "half-perim-sq": "This counts only two of the square's four sides.",
    "perim-given": "This is the perimeter itself, not the area.",
    "tri-half": "This is base × height; a triangle's area is half of that.",
    "tri-add": "This adds the base and height instead of using ½ × base × height.",
    "angle-one": "This subtracts only one of the two given angles from 180°.",
    "angle-sum": "This is the sum of the two given angles, not the third angle.",
    "circ-not-area": "This is the circumference (2πr), not the area.",
    "area-nosq": "This forgets to square the radius.",
    "area-not-circ": "This is the area (πr²), not the circumference.",
    "circ-half": "This is πr; the circumference is 2πr.",
    "circ-diam": "This puts the diameter into 2πr; with the diameter, the circumference is πd.",
    "pyth-add": "This adds the legs; the hypotenuse is √(a² + b²).",
    "pyth-nosqrt": "This is the square of the distance; take the square root.",
    "pyth-nosq": "This adds the horizontal and vertical changes without squaring them.",
    "supp-not-comp": "This uses 180°; complementary angles add up to 90°.",
    "comp-not-supp": "This uses 90°; supplementary angles add up to 180°.",
    "full-turn": "This uses 360°; supplementary angles add up to 180°.",
    "same-angle": "This is the given angle itself.",
    "vol-square": "This is the area of one face (s²), not the volume (s³).",
    "sa-not-vol": "This is the surface area, not the volume.",
    "vol-not-sa": "This is the volume, not the surface area.",
    "sa-one-face": "This is the area of just one face; a cube has 6.",
    "sa-four": "This counts only 4 of the cube's 6 faces.",
    "sa-nosq": "This forgets to square the side length.",
    "sim-linear": "This scales the area by the length ratio; areas scale by the square of it.",
    "sim-cube": "This scales by the cube of the length ratio, which is how volumes scale, not areas.",
    "arc-sector": "This is the sector's area, not the arc length.",
    "arc-whole": "This is the whole circumference, not the arc.",
    "cyl-lateral": "This is the curved surface area (2πrh), not the volume.",
    "cyl-cone": "This is the volume of a cone (⅓πr²h), not a cylinder.",
    "cyl-nosq": "This forgets to square the radius.",
    "poly-exterior": "This is the exterior angle, not the interior angle.",
    "poly-sum": "This is the sum of all the interior angles, not one angle.",
    "pct-complement": "This is 100% minus the correct percent.",
    "pct-amount": "This is the amount of the change, not the percent change.",
    "pct-new-old": "This is the new value as a percent of the old one; subtract 100% to get the increase.",
    "pct-remaining": "This is the percent that remains, not the percent decrease.",
    "pct-newvalue": "This is the new value, not a percent change.",
    "pct-rate-only": "This is just the percent itself, not a price.",
    "pct-sub-pct": "This subtracts the percent as if it were dollars.",
    "pct-add-pct": "This adds the percent as if it were dollars.",
    "pct-simple": "This is simple growth: it adds the same amount each year instead of growing on the new total.",
    "pct-net": "This combines the two percent changes into one, but the second change is a percent of the new price, not the original.",
    "pct-reverse": "This adds the discount percent of the sale price; the discount was a percent of the original, larger price.",
    "pct-add-shares": "This adds the two percents; a percent of a percent is found by multiplying them.",
    "pct-return": "This is the size of the decrease, but the increase is measured from the smaller number, so it must be a larger percent.",
    "fn-add": "This adds the coefficient, the constant and the input instead of multiplying the coefficient by the input.",
    "fn-dist": "This multiplies the coefficient by (x + the constant) instead of by x alone.",
    "fn-double": "This doubles x instead of squaring it.",
    "fn-output": "This is the output f(a), not the input a.",
    "comp-skip": "This is f(x) at the original input, skipping g. Apply g first, then f.",
    "comp-order": "This is g(f(x)): the functions were applied in the wrong order.",
    "abs-drop": "This drops the absolute value bars; an absolute value is never negative.",
    "roots-sign": "These are the opposites of the roots: if (x − p) is a factor, the root is p, not −p.",
    "roots-one-sign": "One of these roots has the wrong sign.",
    "vertex-x-sign": "The x-coordinate has the wrong sign: the vertex is at x = −b/(2a).",
    "coords-swap": "The two coordinates are swapped.",
    "vertex-c": "This uses the constant term as the y-coordinate; substitute the vertex's x-value to find y.",
    "vieta-sign": "This is b/a; the sum of the roots is −b/a.",
    "vieta-product": "This is the product of the roots, not their sum.",
    "vieta-b": "This is the coefficient b itself; the sum of the roots is −b/a.",
    "sqrt-both": "There is another solution: both the positive and the negative square root work.",
    "sqrt-half": "This divides by 2 instead of taking the square root.",
    "sys-swap": "The values of x and y are swapped.",
    "sys-smaller": "This is the smaller number.",
    "sys-sum": "This is the sum of the two numbers, not the larger one.",
    "prob-one": "This is the probability of one particular outcome; count every outcome that fits.",
    "prob-other": "This is the probability of the other color.",
    "prob-ratio": "This compares one color to the other (a ratio); a probability compares to the total.",
    "prob-one-flip": "This is the probability for a single flip.",
    "prob-replace": "This treats the draws as if the first item were put back.",
    "prob-first-only": "This is the probability of only the first event.",
    "prob-exactly-none": "This is the probability of no successes at all, the opposite of what is asked.",
    "prob-exactly-one": "This is the probability of exactly one head, not at least one.",
    "prob-both": "This is the probability that both rolls are 6s.",
    "prob-add": "This adds the probabilities; for both events to happen, multiply them.",
    "prob-joint": "This divides by everyone surveyed; the student is chosen only from the group named.",
    "prob-cond-group": "This divides by the wrong group: the student is chosen only from the students in the activity.",
    "prob-ignore-cond": "This ignores which group the student is chosen from and uses all grade 8 students.",
    "exp-mult-add": "This multiplies the exponents; when multiplying powers of the same base, add them.",
    "exp-base-double": "This changes the base; when multiplying powers of the same base, the base stays the same.",
    "exp-sub": "This subtracts the exponents; for multiplication, add them.",
    "exp-add-div": "This adds the exponents; when dividing, subtract them.",
    "exp-div-div": "This divides the exponents; when dividing powers, subtract them.",
    "exp-mult-div": "This multiplies the exponents; when dividing powers, subtract them.",
    "exp-sub-order": "This subtracts the exponents in the wrong order.",
    "exp-pow-add": "This adds the exponents; a power raised to a power multiplies them.",
    "exp-pow-coef": "This multiplies by the outer exponent instead of raising to it.",
    "exp-pow-pow": "This raises the exponent to a power; the exponents should be multiplied.",
    "exp-value": "This is the value of the power, not the exponent.",
    "exp-zero-alone": "This leaves out the + 1.",
    "exp-zero-base": "This treats the power 0 as the base itself; any nonzero number to the power 0 is 1.",
    "exp-coef-nosq": "This doesn't apply the outer exponent to the coefficient.",
    "exp-frac-mult": "This multiplies the base by the exponent instead of taking a root and a power.",
    "exp-frac-root": "This only takes the root; it still needs to be raised to the power in the numerator.",
    "exp-pow-dist": "This multiplies only x by the outer exponent, not the whole expression in parentheses.",
    "sci-add-coef": "This adds the decimal parts; when multiplying, multiply them.",
    "sci-mult-exp": "This multiplies the powers of 10; when multiplying, add the exponents.",
    "sci-norm": "This is off by a factor of 10: after multiplying, the decimal part was not adjusted correctly.",
    "stat-sum": "This is the sum; divide by how many numbers there are.",
    "stat-max": "This is the largest number, not the mean.",
    "stat-min": "This is the smallest value.",
    "stat-largest": "This is the largest value.",
    "stat-unsorted": "This is the first number as listed; sort the list before finding the middle.",
    "range-add": "This adds the largest and smallest values; the range subtracts them.",
    "like-mult": "This multiplies the coefficients; combining like terms adds them.",
    "like-miss-x": "This leaves out one of the x-terms.",
    "like-miss-y": "This leaves out one of the y-terms.",
    "dist-partial": "This multiplies only the first term inside the parentheses; distribute to every term.",
    "sub-as-add": "This adds a term that should be subtracted.",
    "unlike": "This combines an x-term with a plain number; only like terms combine.",
    "sub-order": "This subtracts the x-coefficients in the wrong order.",
    "dist-add": "This adds instead of multiplying when distributing.",
    "mono-add-coef": "This adds the coefficients; when multiplying, multiply them.",
    "foil-middle": "This leaves out the middle term (the outer and inner products).",
    "foil-swap": "The middle coefficient and the constant are swapped.",
    "foil-mid-sign": "The middle term has the wrong sign.",
    "foil-const-sign": "The constant term has the wrong sign.",
    "ratio-larger": "This is the larger quantity, not the smaller one.",
    "ratio-parts": "This is the number of parts in the ratio, not a quantity.",
    "ratio-one-part": "This is the size of one part, not the total.",
    "rate-unit": "This is the cost of one pound, not of the amount asked about.",
    "pemdas-parens": "This ignores the parentheses: work inside them first.",
    "pemdas-left": "This works strictly left to right; multiplication comes before subtraction.",
    "pemdas-add-first": "This adds before multiplying; multiplication comes first.",
    "sub-not-add": "This subtracts the last number instead of adding it.",
    "pemdas-sub-first": "This subtracts first; division and multiplication come before subtraction.",
    "div-mult-order": "This multiplies before dividing; division and multiplication are done left to right.",
    "abs-forgot": "This forgets to take the absolute value of the negative number.",
    "abs-neg": "Absolute values are never negative.",
    "frac-no-flip": "This multiplies by the second fraction instead of by its reciprocal.",
    "frac-flip-first": "This flips the first fraction instead of the second.",
    "negsq": "This squares the negative sign too: −a² means −(a²).",
    "lcm-add": "This adds the numbers instead of finding a common multiple.",
    "lcm-product": "This is the product of the numbers, a common multiple but not the least one.",
    "lcm-gcf": "This is the greatest common factor, not the least common multiple.",
    "count-off-one": "This is off by one: count both the first and the last multiple.",
    "count-from-one": "This counts every multiple from the first one up, not just those in the range.",
    "cycle-other": "This digit is in the repeating pattern, but at a different place from the one this exponent lands on.",
    "rem-not-reduced": "This is bigger than the divisor, so it isn't a remainder yet; divide once more.",
    "rem-same": "This is the remainder of n itself, not of the new expression.",
    "rem-no-add": "This leaves out the number that is added.",
    "composite": (opt) => {
      const n = Number(opt);
      const p = Number.isInteger(n) && n > 3 ? smallestFactor(n) : 0;
      return p ? n + " = " + p + " × " + n / p + ", so it isn't prime." : "";
    },
    // Writing: conventions
    "sv-plural": "This verb is plural, but the subject is singular.",
    "sv-singular": "This verb is singular, but the subject is plural.",
    "tense-time": "The text gives a time that this verb tense doesn't match.",
    "sv-nearer": "With neither…nor, the verb agrees with the nearer subject, which is singular.",
    "sv-one-of": "The subject is \"one,\" which is singular.",
    "pron-subject": "\"I\" is a subject pronoun; after a preposition, use an object pronoun.",
    "pron-reflexive": "A reflexive pronoun like \"myself\" needs the same person earlier in the sentence as the subject.",
    "pron-possessive": "\"Mine\" shows ownership; the sentence needs an object pronoun.",
    "there": "\"There\" refers to a place, not ownership.",
    "theyre": "\"They're\" means \"they are.\"",
    "theirs": "\"Theirs\" stands alone and can't come before a noun.",
    "its": "\"It's\" means \"it is.\"",
    "not-word": "\"{opt}\" isn't a standard English word.",
    "who-subject": "\"Who\" is a subject form; after the preposition \"to,\" use \"whom.\"",
    "whose-poss": "\"Whose\" shows ownership, which the sentence doesn't need here.",
    "whos": "\"Who's\" means \"who is\" or \"who has.\"",
    "needs-poss": "The sentence needs a possessive word here (the author's book).",
    "less": "\"Less\" is for amounts you can't count; students can be counted.",
    "effect": "\"Effect\" is usually a noun; after \"will,\" the sentence needs a verb.",
    "will-base": "After \"will,\" use the base form of the verb.",
    "then": "\"Then\" is about time; comparisons use \"than.\"",
    "more-as": "\"More\" pairs with \"than,\" not \"as.\"",
    "lay": "\"Lay\" means to put something down and needs an object.",
    "lied": "\"Lied\" means told a lie; after \"to,\" the base form is needed.",
    "accept": "\"Accept\" means to receive; the sentence needs \"except\" (excluding).",
    "between": "\"Between\" is for two; use \"among\" for three or more.",
    "good": "\"Good\" is an adjective; to describe how someone did something, use the adverb \"well.\"",
    "could-of": "\"Could of\" is a mistake for \"could have.\"",
    "have-participle": "After \"have,\" use the past participle (\"finished\").",
    "could-had": "After \"could,\" the helping verb is \"have,\" not \"had.\"",
    "modal-past": "After \"could,\" a past action needs \"have\" plus the past participle (\"could have finished\").",
    "between-each": "\"Between\" is for two, and \"each of\" turns the group into one person at a time.",
    "among-each": "\"Among\" needs a group after it; \"each of\" turns the group into one person at a time.",
    "as-plain": "Between \"as\" and \"as,\" use the plain form of the word, not \"better\" or \"best.\"",
    "expect": "\"Expect\" means to think something will happen; the sentence needs \"except\" (excluding).",
    "their-number": "\"Their\" is plural, but it refers to one thing here.",
    "pron-singular": "This pronoun is singular, but the noun it stands for is plural.",
    "comma-intro-missing": "An introductory phrase needs a comma before the main part of the sentence.",
    "comma-split": "This comma splits the introductory phrase in two.",
    "comma-misplaced": "The comma is in the wrong place: it cuts the phrase off from its object.",
    "semi-dependent": "A semicolon must join two complete sentences, and the part after it can't stand alone.",
    "semi-and": "Use either a semicolon or a comma with \"and\" between two sentences, not a semicolon and \"and\" together.",
    "comma-subj-verb": "There shouldn't be a comma between a subject and its verb.",
    "colon-after-verb": "A colon must follow a complete sentence; here it cuts the verb off from what it introduces.",
    "colon-subj-verb": "A colon can't separate a subject from its verb.",
    "comma-adj-noun": "There shouldn't be a comma between a number and the noun it describes.",
    "apos-thing": "The apostrophe belongs on the owner, not on the thing that is owned.",
    "apos-singular": "This makes the owner singular, but there are several owners.",
    "apos-extra-s": "This adds an extra s to a noun that is already plural.",
    "comma-verb-obj": "There shouldn't be a comma between a verb and what follows it.",
    "list-commas": "Items in a list need commas between them.",
    "appos-pair": "Extra information in the middle of a sentence needs a comma on both sides.",
    "restrictive": "This information tells which one is meant, so it isn't set off with commas or dashes.",
    "finite-missing": "This form can't be the sentence's main verb, so the sentence is left without one.",
    "finite-extra": "This adds a second main verb, so two sentences run together without a joining word.",
    "appos-mismatch": "The interruption opened with a different mark, and it has to close with the same one.",
    "dash-pair": "A phrase that starts with a dash must end with a dash too; don't mix a dash and a comma.",
    "dash-missing": "The closing dash is missing.",
    "quote-outside": "In American English, the period goes inside the closing quotation mark.",
    "quote-comma": "A comma is needed after \"said\" to introduce the quotation.",
    "quote-end-comma": "The sentence has to end with a period, not a comma.",
    "apos-plural": "\"s'\" shows plural ownership, but the owner is one person.",
    "apos-missing": "Ownership needs an apostrophe.",
    "apos-extra": "There's an extra apostrophe.",
    "splice": "Two complete sentences can't be joined with only a comma.",
    "run-on": "Two complete sentences can't run together without punctuation.",
    "comma-after-conj": "The comma belongs before the joining word, not after it.",
    "adverb-comma-splice": "A comma alone can't join two sentences, even with a word like this one after it.",
    "adverb-no-comma": "The word that starts the second sentence needs a comma after it.",
    "adverb-run-on": "Without a semicolon or period, the two sentences run together.",
    "series-semi": "The other items in this list are separated by semicolons, so this one must be too.",
    "series-colon": "A colon can't separate two items in a list.",
    "subj-verb-punct": "No punctuation belongs between a subject and its verb.",
    "title-name-punct": "A title right before a name (\"the poet Anja Brekke\") identifies the person, so no punctuation separates them.",
    "verb-obj-punct": "No punctuation belongs between a verb and the clause that completes it.",
    "wc-adverb": "This is an adverb; the noun needs an adjective in front of it.",
    "wc-noun": "This is a noun, but the blank needs an adjective to describe the noun after it.",
    "wc-article": "\"A\" or \"an\" can't come before a plural noun.",
    "parallel": "This breaks the pattern: every item in the list should have the same form.",
    "parallel-pair": "This doesn't have the same form as the part it is paired with.",
    "dangling": "This still has the bag doing the rushing; the opening phrase must describe a person.",
    "dangling-subject": "What comes right after the comma isn't what the opening phrase describes.",
    "misplaced": "The opening phrase ends up describing the wrong noun; it must come right before the thing it describes.",
    "comma-after-but": "There shouldn't be a comma after \"but\".",
    "faulty-comp": "This compares the item to a person instead of to the other person's item.",
    "comp-unlike": "This compares two different kinds of things; a sentence must compare like with like.",
    "comp-verb": "This uses a plural verb with a singular subject.",
    // Writing: expression of ideas
    "wordy": "This says the same thing in more words.",
    "missing-info": "This is shorter, but it leaves out something that the next sentence refers to.",
    "passive": "Passive voice (\"was written by\") takes more words to say the same thing.",
    "double-neg": "This uses two negatives together.",
    "not-redundant": "Nothing in this phrase repeats itself.",
    "repeats-context": "This repeats information that the text already gives.",
    "register": "This is too casual for the formal tone of the text.",
    "tr-contrast": "\"{opt}\" signals a contrast, which isn't how these sentences are related.",
    "tr-cause": "\"{opt}\" signals a result, which isn't how these sentences are related.",
    "tr-example": "\"{opt}\" introduces an example, but the sentence after the blank isn't an example of the one before it.",
    "tr-sequence": "\"{opt}\" signals the next step in time, which isn't how these sentences are related.",
    "tr-similarity": "\"{opt}\" signals a similarity, which isn't how these sentences are related.",
    "tr-addition": "\"{opt}\" adds a further point in the same direction, which isn't how these sentences are related.",
    "tr-restate": "\"{opt}\" signals a restatement, but the sentence after the blank doesn't say the same thing in other words.",
    "syn-difference": "This compares when the two were built or opened, which isn't what the goal asks for.",
    "syn-similarity": "This states a feature the two share, which isn't what the goal asks for.",
    "syn-location": "This only says where one of them is, which isn't what the goal asks for.",
    "syn-introduce": "This introduces just one of them, which isn't what the goal asks for.",
    "syn-part": "This is accurate, but it does only part of what the goal asks for.",
    // Reading
    "rd-contradicts": "The passage says the opposite.",
    "rd-unsupported": "Nothing in the passage says or suggests this.",
    "rd-not-stated": "The passage doesn't give this reason or detail.",
    "rd-wrong-def": "This isn't how the passage defines the term.",
    "rd-context": "This meaning doesn't fit how the word is used in the passage.",
    "rd-new-topic": "The final sentence stays on the same topic; it names what was just described.",
    // 2026-11-20 SAT Math new families: wrong-choice notes (math-new/*.js; reports/content/2026-11-20-math-quality-audit.md). BEGIN
    "mn-model-ratio": "This treats the quantity as proportional to the input, as if there were no fixed starting amount: it scales one of the given totals.",
    "mn-model-int-point": "This uses one of the given totals as the starting value, but that total already includes the rate times its input.",
    "mn-model-sign": "This moves in the wrong direction from a given value: it adds the change where it should subtract it, or the reverse.",
    "mn-model-swap": "This swaps the rate and the starting value.",
    "mn-model-norun": "This uses the change in the output as the rate without dividing by the change in the input.",
    "mn-model-first-value": "This is one of the given values, which already includes the change over its input; the starting value comes from working back to an input of 0.",
    "mn-model-rate-not-start": "This is the rate of change, not the starting value.",
    "mn-model-one-unit": "This works back only one unit of input from a reading, not all the way to an input of 0.",
    "mn-model-wrong-x": "This subtracts the rate times the input of the other reading.",
    "mn-model-nofee": "This leaves out the constant term (the starting amount or the y-intercept).",
    "mn-model-fee-sign": "This adds the fixed amount where it should be subtracted before dividing by the rate.",
    "mn-model-from-point": "This measures the time from one of the given readings instead of from the start.",
    "mn-interp-value": "This reads the number as a value of the input or the output, but in the model it is a coefficient or a constant term.",
    "mn-interp-percent": "A linear model changes by the same amount each unit, not by the same percent of its current value.",
    "mn-interp-xint": "This is when the output reaches 0, which is the starting value divided by the rate.",
    "mn-interp-recip": "This is 1 divided by the rate: the amount of input needed for the output to change by 1.",
    "mn-interp-rate-not-start": "This describes the rate of change, which is the number multiplied by the input, not the constant term.",
    "mn-interp-after-one": "The value after one unit of input is the constant plus the rate, not the constant alone.",
    "mn-ineq-dir": "This inequality points the wrong way for the \"at most\" or \"at least\" condition.",
    "mn-ineq-swap": "This swaps the starting amount and the rate; the rate is what multiplies the variable.",
    "mn-ineq-nobase": "This leaves out the amount that is already there and uses only the rate.",
    "mn-ineq-strict": "\"At most\" and \"at least\" include the boundary value, so the inequality isn't strict.",
    "mn-ineq-tie": "At this value the two costs are equal, so one of them doesn't cost less.",
    "mn-ineq-roundup": "This rounds the boundary up, which goes past the limit.",
    "mn-ineq-rounddown": "This rounds the boundary down, which falls short of what is needed.",
    "mn-ineq-addbase": "This adds the starting amount where it should be subtracted.",
    "mn-ineq-norate": "This forgets to divide by the rate per item.",
    "mn-ineq-one-rate": "This uses only one plan's per-use rate instead of the difference between the two rates.",
    "mn-ineq-rate-sum": "This adds the two per-use rates; it is the difference between them that closes the gap.",
    "mn-ineq-fails-one": "This combination meets one of the two conditions but not the other.",
    "mn-ineq-swap-coef": "This matches each price or weight with the wrong item.",
    "mn-ineq-swap-coef-pair": "This combination works only if the two prices or rates are matched with the wrong items; with the right ones it fails a condition.",
    "mn-ineq-swap-totals": "This swaps the two limits, putting each one with the wrong inequality.",
    "mn-ineq-ignore-limit": "This ignores the limit on the number of items.",
    "mn-ineq-no-diff": "This divides by one price instead of by the difference between the two prices.",
    "mn-sys-other-var": "This is the value of the other unknown, not the one asked for.",
    "mn-sys-sum-price": "This combines the two prices into one sum instead of giving each kind of item its own price.",
    "mn-sys-no-diff": "This divides by one price instead of by the difference between the two prices.",
    "mn-sys-swap-totals": "This swaps the two totals: the number of items belongs with a + b, and the money with the prices.",
    "mn-sys-swap-prices": "This matches each price with the wrong item.",
    "mn-sys-divide-price": "This divides each count by its price; the money from each kind is the price times the count.",
    "mn-sys-d-once": "This subtracts the price difference only once, but it applies to every one of the higher-priced items.",
    "mn-sys-average": "This is an average price over all the items, not the price asked for.",
    "mn-sys-one-var": "This is only one part of what the question asks for.",
    "mn-sys-subtract-orders": "This subtracts one order's total from the other's, which doesn't give the price of one of each item.",
    "mn-sys-parallel": "These two lines have the same slope but different intercepts, so the system has no solution.",
    "mn-sys-same-line": "The second equation is a multiple of the first, so both describe the same line and the system has infinitely many solutions.",
    "mn-param-noscale": "This copies a coefficient without adjusting for the factor between the two equations.",
    "mn-param-scale-wrong-way": "This multiplies by the factor between the equations where it should divide, or divides where it should multiply.",
    "mn-param-constants": "This uses the ratio of the constants, which doesn't decide whether the lines are parallel.",
    "mn-param-infinite": "With this value the two equations describe the same line, which gives infinitely many solutions, not none.",
    "mn-param-nosolution": "With this value the lines are parallel and distinct, which gives no solution, not infinitely many.",
    "mn-param-nosqrt": "This stops at k² (the product of the two coefficients) instead of solving for k.",
    "mn-param-recip": "This is the reciprocal of the ratio asked for.",
    "mn-param-wrong-coef": "This matches k with the coefficient of the other variable.",
    "mn-count-forgot-term": "This leaves out the other variable term on the left side when matching coefficients.",
    "mn-count-sign": "This moves a variable term across the equals sign without changing its sign.",
    "mn-count-constants": "This matches the constant terms; for no solution it is the variable terms that must match.",
    "mn-count-noscale": "This ignores the number outside the parentheses, which multiplies every term inside.",
    "mn-count-wrong-divisor": "This divides by the coefficient of the variable instead of by the number that multiplies k.",
    "mn-count-distribute": "This adds the number outside the parentheses instead of multiplying by it.",
    "mn-count-identity-choice": "Both sides of this equation simplify to the same expression, so it has infinitely many solutions.",
    "mn-count-one": "The variable terms in this equation have different coefficients, so it has exactly one solution.",
    "mn-count-distribute-choice": "Once the left side is multiplied out, its variable term differs from the right side's, so this equation has exactly one solution.",
    "mn-table-ratio": "This divides one output by its input, which gives the slope only for a line through the origin.",
    "mn-table-norun": "This uses the change between rows as the slope, but the inputs in the table are more than 1 apart.",
    "mn-table-recip": "This uses run ÷ rise for the slope, the reciprocal of the correct slope.",
    "mn-table-int-sign": "This has the sign of the y-intercept wrong.",
    "mn-table-slope-sign": "This uses the slope with the wrong sign.",
    "mn-lines-yint": "This is the y-intercept, not the x-intercept.",
    "mn-lines-perp-not-par": "This uses the perpendicular slope, but line k is parallel.",
    "mn-lines-par-sign": "This line has the opposite slope, so it isn't parallel to the given line.",
    "mn-lines-y-as-int": "This uses the point's y-coordinate as the y-intercept.",
    "mn-lines-shown-int": "This belongs to the line shown, not to line k.",
    "mn-perp-par": "This value makes the two slopes equal, so the lines would be parallel.",
    "mn-perp-sign": "This value makes the slopes opposites but not reciprocals.",
    "mn-perp-recip": "This value makes the slopes reciprocals with the same sign.",
    "mn-perp-par-int": "This comes from a line with the same slope as the given line, which is parallel, not perpendicular.",
    "mn-perp-sign-int": "This comes from changing only the sign of the slope, without also taking its reciprocal.",
    "mn-perp-recip-int": "This comes from taking the reciprocal of the slope but keeping its sign.",
    "mn-formula-order": "This undoes the operations in the wrong order.",
    "mn-formula-noinvert": "This multiplies where it should divide, or divides where it should multiply.",
    "mn-formula-recip": "This is the reciprocal of the correct expression.",
    "mn-formula-sign": "This adds where it should subtract, or subtracts where it should add.",
    "mn-formula-partial": "This leaves out part of what multiplies or divides the variable.",
    "mn-formula-both-sides": "The variable still appears on both sides, so this doesn't solve for it.",
    "mn-formula-distribute": "This doesn't apply the factor outside the parentheses to every term.",
    "mn-formula-nosqrt": "This stops at the square, without taking the square root.",
    "mn-formula-recip-sum": "The reciprocal of a sum isn't the sum of the reciprocals.",
    "mn-formula-subtract": "This subtracts a term that actually multiplies the variable.",
    "mn-formula-swap-letters": "This switches the roles of the two variables instead of solving for the one asked for.",
    "mn-formula-percent-back": "This takes the percent of the final amount; the percent was of the original amount, so divide by the factor instead.",
    "mn-formula-constant": "This uses the constant term, which cancels when two values are compared.",
    "mn-formula-same-change": "This assumes both variables change by the same amount; the coefficient changes the size of the change.",
    "mn-abs-sign": "This has the sign of the number inside the absolute value wrong.",
    "mn-abs-swap": "This swaps the target value and the allowed difference.",
    "mn-abs-dir": "This describes the values that are too far from the target, not the ones within it.",
    "mn-abs-endpoints": "This counts the gaps between the endpoints, not the whole numbers from one end to the other.",
    "mn-abs-one-side": "This counts the values on only one side of the target.",
    "mn-abs-strict": "This leaves out the two endpoints, which are allowed.",
    "mn-abs-one": "This is only one of the two solutions.",
    "mn-abs-opposites": "This assumes the two solutions are opposites, which is true only when nothing is added to or subtracted from the x-term inside the absolute value.",
    "mn-abs-diff-sum": "This mixes up the sum and the difference of the two solutions.",
    "mn-abs-nodivide": "This is the number on the right side of the equation, not the distance between the solutions.",
    "mn-abs-strict-incl": "This counts the two endpoints, but \"less than\" leaves them out.",
    "mn-abs-max-value": "This is the greatest allowed value, not the number of whole-number values.",
    "mn-ineq-roundup-cost": "This rounds the boundary up, to a number at which the other option is already cheaper.",
    "mn-ineq-strict-count": "This treats the boundary value as not allowed, but \"at most\" and \"at least\" include it.",
    "mn-ineq-multiply": "This multiplies by the rate per item where it should divide by it.",
    "mn-sys-all-one-kind": "This divides the whole total by one price, as if every item were of that kind.",
    "mn-ineq-combine": "This adds the starting amount to the rate per item, as if the starting amount were charged again for every item.",
    "mn-sys-price-diff": "This is the difference between the two prices, not between the numbers of items.",
    "mn-exp-factor-as-rate": "This reads the growth factor itself as the percent change; the change is the factor minus 1.",
    "mn-exp-direction": "This has growth and decay reversed.",
    "mn-exp-linear": "This treats the change as the same amount every period, but a percent change applies to the current amount.",
    "mn-exp-multiply-t": "This multiplies by the factor times the number of periods instead of raising the factor to that power.",
    "mn-exp-rate-factor": "This uses the rate itself as the base; the base is 1 plus or minus the rate.",
    "mn-exp-linear-model": "This is a linear model: it adds or subtracts the rate once per period instead of multiplying by a factor.",
    "mn-exp-decimal": "This puts the decimal point in the wrong place when it turns the percent into a decimal.",
    "mn-exp-period-invert": "This multiplies the time by the period length instead of dividing by it, so the change happens far too often.",
    "mn-exp-swap-base": "This swaps the base and the length of the period.",
    "mn-exp-period-ignore": "This applies the factor every unit of time instead of once per period.",
    "mn-exp-add-rates": "This adds the percents for the separate periods, but each period's change applies to the new amount.",
    "mn-exp-power-rate": "This raises the percent itself to a power; it is the growth factor that gets raised to the power.",
    "mn-exp-nominal": "This divides the yearly rate by 12 and compounds monthly, which gives a different model from the one stated.",
    "mn-exp-divide-start": "This divides the starting amount by 12; changing the unit of time doesn't change the starting amount.",
    "mn-exp-shift-not-scale": "This shifts the time by 12 instead of converting months to years by dividing by 12.",
    "mn-exp-count-periods": "This uses the wrong number of periods.",
    "mn-exp-divide-periods": "This divides by 2 times the number of periods instead of halving once for each period.",
    "mn-exp-reverse-pct": "This adds or subtracts the total percent from the final value; the percents were of earlier amounts, so divide by the growth factor instead.",
    "mn-exp-shift-start": "This is the value at t = 0, but with an exponent of the form t − c, the coefficient is the value at t = c.",
    "mn-exp-shift-sign": "This shifts the year in the wrong direction.",
    "mn-exp-change-not-value": "The coefficient is a value of the quantity, not a change in it.",
    "mn-lve-first-diff": "This uses the difference between the first two values, but the differences aren't constant, so f isn't linear.",
    "mn-lve-diff-as-factor": "This uses a difference between values as if it were the factor between them.",
    "mn-lve-factor-as-diff": "This uses the factor between values as if it were a constant difference.",
    "mn-lve-first-ratio": "This uses the ratio of the first two values, but the ratios aren't constant, so f isn't exponential.",
    "mn-lve-value-as-diff": "This uses one of the values as the change, instead of the difference between consecutive values.",
    "mn-lve-amount-as-pct": "A change of the same amount each period is linear, not exponential.",
    "mn-lve-mixed-reason": "The type of function and the reason don't match: a constant amount means linear, and a constant percent means exponential.",
    "mn-lve-direction-reason": "Whether a quantity increases or decreases doesn't decide whether it is linear or exponential.",
    "mn-lve-pct-as-amount": "A change of the same percent each period is exponential, not linear.",
    "mn-lve-one-plan": "This is one plan's balance, not the difference between the two balances.",
    "mn-quad-const-as-max": "The greatest height comes from the vertex, not from the constant term.",
    "mn-quad-const-as-time": "The constant term is a height (the value at t = 0), not a time.",
    "mn-quad-neg-square": "This makes the squared term positive, but −5t² is negative for every nonzero t.",
    "mn-quad-square-as-double": "This doubles the input instead of squaring it.",
    "mn-quad-square-coef": "This squares the coefficient along with the input; −5t² means −5 times t².",
    "mn-quad-drop-square": "This leaves out the squared term.",
    "mn-quad-initial": "This is the starting height, the value at t = 0, not the greatest height.",
    "mn-quad-time-not-height": "This is a time, the t-value of the vertex, not a height.",
    "mn-quad-vertex-time": "This is the time of the greatest height, not the other time at the given height.",
    "mn-quad-rise": "This is how far it rises above its starting height, not how high it is.",
    "mn-quad-coef": "This is the coefficient of t, which isn't a height.",
    "mn-quad-no-two": "This divides by a instead of by 2a in −b/(2a).",
    "mn-quad-y-not-x": "This is the greatest value, not the input where it happens.",
    "mn-quad-root-not-vertex": "This is a value of the input where the quadratic equals 0, not the one asked for.",
    "mn-quad-add-vertex": "This adds the given time to the vertex time instead of reflecting it across the vertex.",
    "mn-quad-double-time": "This doubles the given time; the two times are symmetric about the vertex, not about 0.",
    "mn-quad-x-not-y": "This is the input at the vertex, not the greatest value.",
    "mn-quad-half-squared": "This squares half the perimeter; a rectangle with that area would need twice as much border.",
    "mn-quad-one-side": "This uses the whole half-perimeter as the length, instead of what is left after the width.",
    "mn-quad-perimeter-times": "This multiplies the whole perimeter by the best width.",
    "mn-quad-increase-not-price": "This is the best price increase, not the price itself.",
    "mn-quad-half-root": "This uses only one zero of the revenue function; the best increase is halfway between both zeros, and it is added to the original price.",
    "mn-quad-price-at-root": "This is the price at which no one would buy, where the revenue is 0.",
    "mn-nls-one-root": "This gives only one of the two points where the graphs meet.",
    "mn-nls-sign": "This has the signs of the x-values wrong.",
    "mn-nls-swap": "This swaps the x- and y-coordinates.",
    "mn-nls-forgot-line": "This leaves out the line's constant when the two equations are set equal.",
    "mn-nls-line-sign": "This moves the line's constant across the equals sign with the wrong sign.",
    "mn-nls-ignore-slope": "This leaves out the line's x-term when the two equations are set equal.",
    "mn-nls-forgot-4": "This leaves out the 4 in (x + y)² = (x − y)² + 4xy.",
    "mn-nls-add-given": "This adds the two given values, which isn't how x + y is related to xy and x − y.",
    "mn-disc-no-4": "This leaves out the 4 in b² − 4ac.",
    "mn-disc-equal": "This value makes the discriminant 0, which gives exactly one solution.",
    "mn-disc-two": "This value makes the discriminant positive, which gives two real solutions.",
    "mn-disc-sign": "This comes from a sign error in −4ac.",
    "mn-disc-no-c": "This leaves out c in 4ac.",
    "mn-disc-no-2": "This is the square root of the constant; the value needed is twice that, because (x + m)² has the middle term 2mx.",
    "mn-disc-const": "This is the constant term, not the coefficient that makes the discriminant 0.",
    "mn-disc-double-c": "This doubles the constant instead of solving k² = 4c.",
    "mn-disc-dir": "This inequality points the wrong way: it describes the other case.",
    "mn-disc-includes-equal": "Including the equals case adds the value that gives exactly one solution.",
    "mn-nosqrt": "This stops at the square without taking the square root.",
    "mn-cs-no-half": "This squares the whole coefficient of x instead of half of it.",
    "mn-cs-add": "This adds the square instead of subtracting it, so the expression is no longer the same.",
    "mn-cs-subtract-b": "This subtracts the coefficient of x instead of the square of half of it.",
    "mn-cs-square-only": "This is the square that completes the square, not the constant that is left over.",
    "mn-cs-forgot-a": "This subtracts the square without multiplying it by the leading coefficient.",
    "mn-cs-c-as-k": "This is the original constant term, which changes when the square is completed.",
    "mn-cs-sign-h": "This has the wrong sign for the number the solutions are centered on.",
    "mn-cs-no-root": "This forgets to take the square root.",
    "mn-cs-no-half-h": "This uses the whole coefficient of x as the center instead of half of it.",
    "mn-cs-forgot-add": "This adds the square on the left side only, not on the right side too.",
    "mn-sq-no-middle": "This leaves out the middle term 2ab when squaring a binomial.",
    "mn-sq-sign-const": "This has the sign of the squared constant wrong; a square is never negative.",
    "mn-sq-half-middle": "This uses ab instead of 2ab for the middle term.",
    "mn-sq-sign-middle": "This has the sign of the middle term wrong.",
    "mn-rat-wrong-factor": "This keeps the factor that cancels and drops the one that stays.",
    "mn-rat-sign": "This has a sign error in the factor that is left.",
    "mn-rat-cancel-terms": "This cancels terms instead of factors; only common factors can be cancelled.",
    "mn-rat-keep-middle": "This uses the middle coefficient of the numerator instead of factoring.",
    "mn-fact-sign": "This has the sign of the constant wrong, so it isn't a factor.",
    "mn-fact-swap": "This swaps the coefficient and the constant of a factor.",
    "mn-fact-mix": "This pairs a coefficient from one factor with the constant from the other.",
    "mn-rat-add-denoms": "This adds the numerators and adds the denominators, which isn't how fractions are added.",
    "mn-rat-no-cross": "This puts the sum of the numerators over the common denominator without rewriting each numerator for it.",
    "mn-rat-cross-swap": "This multiplies each numerator by its own denominator's constant instead of the other fraction's.",
    "mn-rat-foil": "This multiplies out the denominator incorrectly, leaving out the x-term.",
    "mn-rat-no-divide": "This uses the constant term without dividing by the other factor's constant.",
    "mn-coef-xterm-sign": "This comes from a sign error in the x-term.",
    "mn-coef-wrong-term": "This is the coefficient of x on the right side, not the value of k.",
    "mn-rat-flip-first": "This flips the first fraction instead of the second one.",
    "mn-rat-multiply-not-divide": "This multiplies by the second fraction instead of by its reciprocal.",
    "mn-zero-sign": "This has the sign of a zero wrong: x − a is 0 at x = a.",
    "mn-zero-coef": "This forgets to divide by the coefficient of x in the factor.",
    "mn-zero-recip": "This is upside down: the zero of cx − d is d/c.",
    "mn-factor-sign": "This has the sign wrong: a zero at x = r gives the factor x − r.",
    "mn-factor-sign-sub": "This substitutes the opposite value: x − r is 0 at x = r, not at x = −r.",
    "mn-factor-wrong-point": "This uses an input where the output isn't 0, so it doesn't give a factor.",
    "mn-factor-output": "This uses an output value; factors come from inputs where the output is 0.",
    "mn-factor-one-sign": "One of these factors has the wrong sign, so it gives the wrong zero.",
    "mn-zero-power": "This uses r² where the cube r³ is needed.",
    "mn-factor-no-const": "This leaves out the constant term of the polynomial.",
    "mn-rem-zero": "This sets the value equal to 0, as if the divisor were a factor, instead of to the remainder.",
    "mn-rem-as-k": "This is the remainder itself, not the value of k.",
    "mn-rad-isolate": "This squares both sides before isolating the square root.",
    "mn-rad-no-square": "This forgets to square the other side.",
    "mn-rad-sign": "This adds where it should subtract when solving the linear equation.",
    "mn-rad-keep-both": "This keeps a value that doesn't satisfy the original equation (an extraneous solution).",
    "mn-rad-extraneous": "This is an extraneous solution: it makes the side with the square root equal a negative number in the original equation.",
    "mn-rad-sum-sign": "This has the wrong sign.",
    "mn-rad-square-binomial": "This squares x + c as x² + c², leaving out the middle term.",
    "mn-rat-no-sol-wrong": "The value found doesn't make any denominator 0, so it is a valid solution.",
    "mn-rat-excluded": "This value makes a denominator 0, so it can't be a solution.",
    "mn-rat-distribute-sign": "This comes from a sign error when multiplying out the parentheses.",
    "mn-rat-drop-denominator": "This comes from ignoring the denominators instead of multiplying both sides by them.",
    "mn-rat-sign-excluded": "This is the opposite of the excluded value, and it doesn't satisfy the equation.",
    "mn-rat-product": "This is the product of the solutions, not their sum.",
    "mn-tr-vert-dir": "This moves the graph vertically in the wrong direction.",
    "mn-tr-vert-as-horiz": "This moves the graph sideways, but adding a number outside f(x) moves it up or down.",
    "mn-tr-shift-dir": "This moves the graph horizontally in the wrong direction.",
    "mn-tr-both-dir": "This moves the graph the wrong way both horizontally and vertically.",
    "mn-tr-reflect-ignore": "This leaves out the reflection: −f(x) turns a minimum into a maximum, and a maximum into a minimum.",
    "mn-tr-order": "This applies the changes in the wrong order.",
    "mn-tr-x-not-y": "This is the x-coordinate of the vertex, not a value of g.",
    "mn-tr-swap": "This swaps the horizontal and vertical shifts.",
    "mn-tr-reflect-axis": "This reflects across the y-axis (replacing x with −x) instead of across the x-axis.",
    "mn-tr-subtract-output": "This subtracts from the output, which moves the graph down instead of sideways.",
    "mn-tr-partial": "This substitutes into some of the terms but not all of them.",
    "mn-fn-drop-minus": "This leaves out the − 1 in the formula.",
    "mn-fn-drop-half": "This forgets to divide by 2.",
    "mn-fn-distribute": "This doesn't apply the operation to every term.",
    "mn-fn-coef-power": "This squares the coefficient along with the variable.",
    "mn-fn-drop-term": "This leaves out one of the terms of the formula.",
    "mn-fn-factor-wrong": "This rewrites the formula as a product that isn't equivalent to it.",
    "mn-fn-next-input": "This substitutes the next whole number instead of the given input.",
    "mn-fn-neg-square": "This treats the square of the negative input as negative; a square is positive.",
    "mn-fn-sign-linear": "This has the sign of the linear term wrong.",
    "mn-fn-comp-order": "This applies the two functions in the other order.",
    "mn-fn-comp-multiply": "This multiplies the two functions' values instead of putting one inside the other.",
    "mn-fn-comp-add": "This adds the two functions' values instead of putting one inside the other.",
    "mn-fn-comp-inner": "This is the inner function's value; the outer function still has to be applied.",
    "mn-fn-comp-skip": "This applies the outer function to the original input, skipping the inner function.",
    "mn-fn-add-not-subtract": "This adds the constant where it should be subtracted.",
    "mn-fn-ignore-condition": "This is the negative solution, which the condition rules out.",
    "mn-fn-sqrt-first": "This takes the square root of the output before subtracting the constant.",
    "mn-disc-none": "This value makes the discriminant negative, which gives no real solutions.",
    "mn-disc-condition": "This value breaks the sign condition the question gives for the constant.",
    "mn-disc-no-4-value": "This comes from leaving out the 4 in b² − 4ac.",
    "mn-rad-value-not-x": "This is the value of each side of the equation at the solution, not the value of x.",
    "mn-exp-reverse-multiply": "This multiplies by the growth factor again instead of dividing by it to go back in time.",
    "mn-rat-no-distribute": "This multiplies only the fraction by the denominator and not the whole number added to it.",
    "mn-rat-sign-a": "This comes from a sign error when moving the constant across the equals sign.",
    "mn-moe-exact": "The sample percent is only an estimate; the population percent isn't known exactly.",
    "mn-moe-sample": "The margin of error describes the population; the sample's own percent is known exactly.",
    "mn-moe-overreach": "The sample came from one population, so the result can't be extended to a different, larger group.",
    "mn-moe-certain": "A margin of error gives plausible values, not certain bounds.",
    "mn-moe-outside": "This value is outside the range given by the margin of error.",
    "mn-moe-value": "This is the margin of error itself, not an estimate for the population.",
    "mn-moe-double": "This adds the margin of error twice.",
    "mn-moe-count": "This is a count in the sample, not in the population.",
    "mn-moe-bound": "This uses one end of the margin-of-error range instead of the sample percent.",
    "mn-moe-smaller": "A smaller random sample gives a larger margin of error.",
    "mn-moe-bias": "Volunteers don't form a random sample, so their answers may be biased, which a margin of error doesn't account for.",
    "mn-moe-repeat": "Asking the same people again gives no new information about the rest of the population.",
    "mn-moe-overlap": "The two ranges of plausible values overlap, so a difference isn't certain.",
    "mn-moe-equal": "Overlapping ranges don't show that the percents are equal; they only fail to show a difference.",
    "mn-moe-no-overlap": "The two ranges of plausible values don't overlap, so the data do suggest a difference.",
    "mn-moe-reverse": "This reverses which group's percent is higher.",
    "mn-study-causal": "Without random assignment to groups, the study can show only an association, not cause and effect.",
    "mn-study-scope": "The people studied came from one population (or were volunteers), so the result can't be extended that far.",
    "mn-study-causal-broad": "This claims cause without random assignment and also extends the result beyond the population sampled.",
    "mn-study-no-cause": "Random assignment supports a cause-and-effect conclusion even with volunteers; using volunteers only limits whom it applies to.",
    "mn-study-assign-assoc": "Random assignment is what allows a cause-and-effect conclusion, not what rules one out.",
    "mn-study-no-cause-rand": "The treatment was randomly assigned, so a cause-and-effect conclusion is supported.",
    "mn-study-too-narrow": "The participants were a random sample of the population, so the result applies to that population, not only to them.",
    "mn-spread-swap-changes": "This swaps the two changes: removing an outlier changes the mean more than the median.",
    "mn-spread-median-same": "The median does change slightly, because removing a value shifts the middle position.",
    "mn-spread-mean-same": "Removing a very large value always lowers the mean.",
    "mn-spread-median-change": "This is the change in the median, not in the mean.",
    "mn-spread-outlier-share": "This divides the outlier by the original count, which isn't the change in the mean.",
    "mn-spread-wrong-count": "This divides by the wrong number of values.",
    "mn-spread-outlier-gap": "This is how far the outlier is from the mean, not how much the mean changes.",
    "mn-spread-sd-close": "Values closer to the mean give a smaller standard deviation, not a larger one.",
    "mn-spread-sd-mean": "Equal means don't make the standard deviations equal; spread is separate from center.",
    "mn-spread-sd-max": "Standard deviation depends on how far all the values are from the mean, not only the largest one.",
    "mn-spread-mean-spread": "The means are equal here, and the spreads are not.",
    "mn-spread-add-change": "This adds the change in the mean to the new mean, which ignores how many values each mean is built from.",
    "mn-spread-average-means": "This averages the means without weighting each by its number of values.",
    "mn-spread-swap-weights": "This weights each mean by the other group's size.",
    "mn-spread-sum-not-mean": "This is the total of all the values, not the mean.",
    "mn-spread-range": "This is the range (largest − smallest), not the interquartile range.",
    "mn-spread-quartile-method": "This finds the quartiles from the wrong halves of the data.",
    "mn-spread-q3": "This is the third quartile, not the interquartile range.",
    "mn-spread-median": "This is the median, not the interquartile range.",
    "mn-rate-no-convert": "This skips a unit conversion, so the answer is in the wrong unit.",
    "mn-rate-convert-dir": "This converts in the wrong direction, multiplying where it should divide or the reverse.",
    "mn-rate-invert": "This multiplies by the rate where it should divide (or the reverse), so the units don't cancel.",
    "mn-rate-rate-only": "This is the amount for one hour, not the time needed.",
    "mn-rate-wrong-amount": "This uses a full spool instead of the amount that is left.",
    "mn-rate-extra-convert": "This converts units that were already the same.",
    "mn-rate-ignore-time": "This ignores that only part of an hour is spent each day.",
    "mn-rate-forgot-gb": "This leaves the size in gigabytes while the rate is in megabytes.",
    "mn-rate-one-coat": "This covers the wall only once; it needs two coats.",
    "mn-rate-liters-not-cans": "This is a number of liters, not a number of cans.",
    "mn-rate-round-down": "This rounds down, which leaves part of the job undone.",
    "mn-rate-one-hour": "This finds the amount for one hour, not for the whole time.",
    "mn-rate-forgot-liters": "This leaves the answer in milliliters.",
    "mn-rate-minutes": "This uses the number of minutes in a day where seconds are needed.",
    "mn-rate-boxes-not-trucks": "This is the number of boxes, not trucks.",
    "mn-rate-round-up": "This rounds up, counting a truck that isn't full.",
    "mn-rate-gallons-not-cost": "This is the number of gallons, not the cost.",
    "mn-rate-skip-step": "This multiplies the distance by the price per gallon, skipping the amount of fuel used.",
    "mn-pct-net": "This combines the two percent changes into one by adding or subtracting them; each change applies to a different amount.",
    "mn-pct-undo-same": "This undoes each change with the opposite percent, but the percents were of different amounts.",
    "mn-pct-one-step": "This undoes only one of the two changes.",
    "mn-pct-reverse": "This takes the percent of the final amount; the percent was of the original amount.",
    "mn-pct-add-number": "This adds the percent as if it were a number of dollars or units.",
    "mn-pct-divide-rate": "This divides by the rate instead of by the factor (1 plus or minus the rate).",
    "mn-pct-add-shares": "This adds the percents, but the second increase applies to the larger amount.",
    "mn-pct-multiply-rates": "This multiplies the percents themselves instead of the growth factors.",
    "mn-pct-points": "This is the change in percentage points, not the percent change.",
    "mn-pct-base": "This divides the change by the new value instead of by the original value.",
    "mn-pct-next-only": "This applies the percent to the next 20 games only, ignoring the games already played.",
    "mn-pct-new-value": "This is the new value, not the percent change.",
    "mn-pct-total-not-more": "This is the total number of wins needed, not the number of additional wins.",
    "mn-pct-wrong-total": "This finds the percent of the games already played instead of all the games.",
    "mn-ratio-other-part": "This is the other part of the ratio.",
    "mn-ratio-part-as-whole": "This treats the total as one part of the ratio.",
    "mn-ratio-one-part": "This is the size of one part, not of the whole share.",
    "mn-ratio-parts-count": "This counts one part too many in the total.",
    "mn-ratio-after-not-before": "This is the amount after the addition, not before it.",
    "mn-ratio-wrong-part": "This is the other part, after the addition.",
    "mn-ratio-difference-parts": "This assumes the added amount equals the change in the ratio's number, as if both ratios used the same multiplier.",
    "mn-ratio-split-added": "This splits the added amount by the ratio, as if it were added to both parts.",
    "mn-circ-center-sign": "This has the signs of the center's coordinates reversed.",
    "mn-circ-center-one-sign": "One coordinate of the center has the wrong sign.",
    "mn-circ-swap": "This swaps the x- and y-coordinates of the center.",
    "mn-circ-r2": "This is r², not the radius.",
    "mn-circ-diameter": "This is the diameter, not the radius.",
    "mn-circ-half-r2": "This halves r² instead of taking its square root.",
    "mn-circ-r-not-r2": "The right side must be r², the radius squared, not the radius.",
    "mn-circ-diameter-sq": "This uses the diameter where the radius is needed, which makes r² four times too big.",
    "mn-circ-no-half": "This uses the coefficients of x and y without halving them.",
    "mn-circ-forgot-add": "This forgets to add the squares that complete the square to the other side.",
    "mn-circ-constant": "This uses the constant term of the equation, which isn't the radius.",
    "mn-circ-near": "This point is close to the circle but not on it.",
    "mn-circ-both-r": "Moving a full radius in both directions puts the point more than one radius away.",
    "mn-circ-endpoint-center": "This uses an endpoint of the diameter as the center.",
    "mn-rad-double": "This uses the diameter instead of the radius.",
    "mn-rad-area": "This computes an area (with r²) instead of a length.",
    "mn-rad-drop-pi": "This leaves out π.",
    "mn-rad-half-arc": "This halves the arc length, as if the formula had a 1/2 in it.",
    "mn-rad-360": "This uses 360° for π radians; π radians is 180°.",
    "mn-rad-no-divide": "This multiplies by π without dividing by 180.",
    "mn-rad-coef-only": "This is only the number in front of π, not the angle in degrees.",
    "mn-rad-pi-as-number": "This replaces π with 3.14 instead of with 180°.",
    "mn-rad-arc-not-area": "This is the arc length (rθ), not the area of the sector.",
    "mn-rad-no-half": "This leaves out the 1/2 in (1/2)r²θ.",
    "mn-rad-degree-formula": "This divides by 360 as if the angle were in degrees.",
    "mn-rad-multiply-r": "This multiplies the arc length by the radius instead of dividing by it.",
    "mn-rad-divide-r2": "This divides by r² instead of by r.",
    "mn-rad-degrees": "This is the angle in degrees; the question asks for radians.",
    "mn-rad-as-degrees": "This treats the angle as if it were in degrees.",
    "mn-rad-arc-only": "This is the arc alone; the perimeter also includes the two radii.",
    "mn-rad-one-radius": "This includes only one of the two radii.",
    "mn-trig-other-ratio": "This uses the other leg, which gives a different trigonometric ratio.",
    "mn-trig-recip": "This is the reciprocal of the ratio.",
    "mn-trig-tan": "This is the tangent (opposite ÷ adjacent), not the ratio asked for.",
    "mn-trig-one-minus": "This subtracts the ratio from 1, which isn't how complementary angles are related.",
    "mn-trig-divide": "This divides by the ratio instead of multiplying, which gives a leg longer than the hypotenuse.",
    "mn-trig-subtract": "This subtracts the known side from the hypotenuse, which isn't how the sides are related.",
    "mn-trig-supplementary": "This makes the angles supplementary (sum 180°); sine equals cosine for complementary angles.",
    "mn-trig-equal-angles": "This sets the angles equal; the sine of one equals the cosine of the other when they add to 90°.",
    "mn-trig-angle-not-x": "This is the measure of an angle, not the value of x.",
    "mn-trig-tan-recip": "This is adjacent ÷ opposite, the reciprocal of the tangent.",
    "mn-trig-subtract-sides": "This subtracts sides instead of using the Pythagorean theorem.",
    "mn-trig-sin-not-tan": "This divides by the hypotenuse, which gives the sine, not the tangent.",
    "mn-trig-cos-not-tan": "This is adjacent ÷ hypotenuse, the cosine, not the tangent.",
    "mn-trig-add-90": "This adds 90 instead of subtracting from 90.",
    "mn-vol-no-third": "This leaves out the fraction in the volume formula (1/3 for a cone, 4/3 for a sphere).",
    "mn-vol-diameter": "This uses the diameter as the radius.",
    "mn-vol-no-square": "This uses r instead of r² in the formula.",
    "mn-vol-double-r": "This uses 2r instead of r².",
    "mn-vol-r2-not-r3": "This uses r² instead of r³.",
    "mn-vol-surface": "This is the surface-area formula 4πr², not the volume.",
    "mn-vol-no-four": "This leaves out the 4 in (4/3)πr³.",
    "mn-vol-ignore-radius": "This ignores that the two containers have different radii.",
    "mn-vol-same-height": "Water poured from a cone doesn't reach the same height in a cylinder.",
    "mn-vol-whole-sphere": "This uses a whole sphere where only half of one is present.",
    "mn-vol-cylinder-only": "This leaves out the hemisphere.",
    "mn-vol-half-wrong": "This uses (1/3)πr³ for the hemisphere instead of (2/3)πr³.",
    "mn-vol-hemi-area": "This adds a hemisphere's curved surface area (2πr²) instead of its volume.",
    "mn-sim-linear-volume": "This scales the volume by k, but volume scales by k³.",
    "mn-sim-area-not-volume": "This scales the volume by k², which is how area scales; volume scales by k³.",
    "mn-sim-add-scale": "This adds to the volume instead of multiplying by the cube of the scale factor.",
    "mn-vol-sqrt-not-cbrt": "This takes a square root instead of a cube root.",
    "mn-vol-square-answer": "This is the square of the radius, not the radius.",
    "mn-vol-diameter-answer": "This is the diameter, not the radius.",
    "mn-vol-round-down": "This rounds down, so the bowl isn't completely full.",
    "mn-vol-cone-cup": "This treats the cup as a cone.",
    "mn-srt-area-no-half": "This leaves out the 1/2 in the area formula.",
    "mn-srt-wrong-ratio": "This uses the side ratios of the other special right triangle.",
    "mn-srt-hyp-as-leg": "This uses the hypotenuse as a leg.",
    "mn-srt-hyp-squared": "This multiplies the hypotenuse by itself.",
    "mn-srt-hyp-equal-leg": "The hypotenuse is longer than each leg, so it can't equal a leg.",
    "mn-srt-swap-legs": "This mixes up the two legs: the shorter leg is opposite the 30° angle.",
    "mn-srt-hyp-not-leg": "This is the hypotenuse, not a leg.",
    "mn-srt-mult-div": "This multiplies by the radical where it should divide, or the reverse.",
    "mn-srt-double-wrong-leg": "This doubles the long leg; the hypotenuse is twice the short leg.",
    "mn-srt-leg-not-hyp": "This is a leg, not the hypotenuse.",
    "mn-srt-double-leg": "This doubles the leg; the hypotenuse is the leg times √2.",
    "mn-srt-half-hyp-45": "This halves the hypotenuse; half the hypotenuse is a leg only in a 30°-60°-90° triangle.",
    "mn-sim-part-whole": "This matches part of a side with a whole side; the ratio must compare matching sides of the two triangles.",
    "mn-sim-invert": "This uses the scale factor upside down.",
    "mn-sim-add": "This adds or subtracts a fixed amount instead of using a ratio.",
    "mn-sim-sum-ratio": "This adds the two parallel sides instead of using their ratio.",
    "mn-sim-wrong-part": "This uses the other segment of the side, not the matching one.",
    "mn-sim-copy-side": "This copies a length from the other side; the parts are proportional, not equal.",
    "mn-sim-whole-not-part": "This is the area of the whole triangle, not the region outside the small one.",
    "mn-sim-linear-area": "This scales the area by the length ratio instead of its square.",
    "mn-sim-part-not-whole": "This is the region outside the small triangle, not the whole triangle.",
    "mn-sim-square": "This multiplies by the ratio twice.",
    "mn-box-range": "This is the range, not the interquartile range.",
    "mn-box-half-box": "This uses only half the box (from the median to the third quartile).",
    "mn-box-median": "This is the median, not a measure of spread.",
    "mn-box-q3": "This is the third quartile, not the interquartile range.",
    "mn-box-iqr": "This is the interquartile range, not the range.",
    "mn-box-max": "This is the maximum, not the range.",
    "mn-box-half-range": "This measures only from the median to the maximum.",
    "mn-box-share-side": "This counts the quarters on the wrong side of that value.",
    "mn-box-share-half": "This miscounts the quarters: each part of a box plot holds about 25% of the data.",
    "mn-box-share-length": "This judges the share by length on the axis, but each quarter of a box plot holds about the same number of values.",
    "mn-box-mean": "A box plot doesn't show the mean.",
    "mn-box-exact": "A box plot doesn't show how many values equal a particular number.",
    "mn-box-compare-median": "This reverses the comparison of the medians.",
    "mn-box-compare-iqr": "This reverses the comparison of the box widths (the IQRs).",
    "mn-box-compare-range": "This reverses the comparison of the ranges.",
    "mn-spread-new-mean-gap": "This uses the outlier's distance from the mean with the outlier included, which understates the change.",
    "mn-spread-total-not-value": "This is the new total of all the values, not the value that was added.",
    "mn-spread-half-box": "This uses only half of the box (from the median to one quartile).",
    "mn-ratio-total": "This is the whole total, not one part of it.",
    "mn-ratio-diff-denominator": "This divides by the difference of the ratio's numbers instead of their sum.",
    "mn-trig-sum-legs": "This divides by the sum of the two legs instead of the side the ratio uses.",
    "mn-trig-hyp-over-adj": "This is hypotenuse ÷ adjacent, the reciprocal of the cosine.",
    "mn-rad-flip-extraneous": "This changes the sign of the rejected value; it still doesn't satisfy the original equation.",
    "mn-rad-square-answer": "This is the square of the solution, not the solution.",
    "mn-meet-time-not-value": "This is the time when they are equal, not the amount at that time.",
    "mn-meet-value-not-time": "This is the amount at the moment they are equal, not the time.",
    "mn-meet-rate-combo": "This combines the rates the wrong way: the gap closes at the difference of the rates when both change in the same direction, and at their sum when they move in opposite directions.",
    "mn-meet-gap": "This is the starting gap between the two amounts, not the answer asked for.",
    "mn-meet-average": "This averages the two starting amounts, which isn't where they meet.",
    "mn-meet-one-rate": "This divides the gap by one rate only.",
    "mn-rate-skip-ratio": "This leaves out the 40-to-1 ratio of sap to syrup.",
    "mn-rate-one-unit": "This finds the time for one liter of syrup, not 18.",
    "mn-rate-skip-density": "This leaves out the density, treating 1 cubic centimeter as 1 gram.",
    "mn-rate-grams-not-cost": "This is the mass in grams, not the cost.",
    "mn-rate-one-convert": "This converts kilometers to meters but hours only to minutes.",
    "mn-rate-forgot-km": "This leaves the distance in kilometers.",
    "mn-rate-one-hectare": "This waters only one hectare instead of three.",
    "mn-rate-forgot-hectare": "This leaves out the conversion from hectares to square meters.",
    "mn-rate-one-machine": "This uses one printer's rate instead of all three together.",
    "mn-rate-copies-not-pages": "This counts copies of the booklet instead of pages.",
    "mn-rate-multiply-machines": "This multiplies by the number of printers instead of dividing by it.",
    "mn-cp-whole": "This divides by everyone, not by the group named in the condition.",
    "mn-cp-reverse": "This reverses the condition: it divides by the size of the other group.",
    "mn-cp-group-share": "This is the share of everyone who is in one group, not the probability asked for.",
    "mn-cp-complement": "This counts the members of the group who don't fit the description.",
    "mn-cp-cond-not-joint": "This applies the share within one group to the whole new group.",
    "mn-cp-group-share-count": "This counts everyone expected in one category, not in both.",
    "mn-cp-sample-count": "This is the count in the original data, not the expected count in the new group.",
    "mn-prob2-complement": "This is the probability of the event itself, not of its complement.",
    "mn-prob2-odds": "This divides the favorable count by the unfavorable count, which gives odds, not a probability.",
    "mn-prob2-one-other": "This counts only one kind of item.",
    "mn-prob2-multiply": "This multiplies the probabilities, which gives the chance of two separate picks, not of one pick being either kind.",
    "mn-prob2-replace": "This treats the picks as if the first item were put back.",
    "mn-prob2-add-picks": "This adds the chances for the two picks instead of multiplying them.",
    "mn-prob2-second-only": "This is only the probability for the second pick.",
    "mn-prob2-fixed-total": "This keeps the total fixed, but adding items increases the total too.",
    "mn-prob2-target-count": "This is the number needed in all, not the number to add.",
    "mn-prob2-forget-denominator": "This forgets that the total grows by the same amount as the favorable count.",
    "mn-scat-resid-sign": "This is predicted minus actual, which has the opposite sign.",
    "mn-scat-resid-no-slope": "This subtracts only the constant term of the model, leaving out the slope term.",
    "mn-scat-linear-for-curve": "This is a linear model, but the points curve: they change by equal factors, not equal amounts.",
    "mn-scat-curve-for-linear": "This is an exponential model, but the points change by roughly equal amounts, which is linear.",
    "mn-scat-direction": "This model goes in the wrong direction (growth instead of decay, or the reverse).",
    "mn-scat-start-value": "This model starts at the wrong value; at x = 0 it should be near the first point.",
    "mn-disc-no-a": "This leaves out a in 4ac.",
    "mn-fn-skip-coef": "This forgets to divide by the coefficient of x² before taking the square root.",
    "mn-rad-arc-as-angle": "This is the arc length itself; the angle is the arc length divided by the radius.",
    "mn-trig-tan-other-angle": "This is the tangent of the other acute angle, P, not Q.",
    "mn-trig-sum-legs-q": "This divides by a leg after adding the two legs, which isn't a trigonometric ratio.",
    "mn-ratio-multiplier": "This is the multiplier for one part of the ratio, not the amount asked for.",
    "mn-abs-double-tol": "This doubles the allowed difference.",
    "mn-abs-half-tol": "This halves the allowed difference.",
    "mn-abs-strict-ineq": "\"Within\" includes the boundary values, so the inequality isn't strict.",
    "mn-meet-round-down": "This rounds the crossing time down, to a time before the two amounts are equal.",
    "mn-meet-start-value": "This is one of the starting amounts, not the amount when the two are equal.",
    "mn-exp-periods-not-time": "This is the number of doubling or halving periods, not the time they take.",
    "mn-exp-linear-time": "This treats the change as a fixed amount per period instead of a repeated factor.",
    "mn-lve-step-factor": "This is the factor for an increase of 2 in x; for an increase of 1 it is the square root of that.",
    "mn-lve-step-diff": "This is the change for an increase of 2 in x; for an increase of 1 it is half of that.",
    "mn-quad-perimeter-not-area": "This is the length of the border, not an area.",
    "mn-quad-near-width": "This is the area for a width 1 unit away from the best width, which is smaller than the greatest area.",
    "mn-disc-no-4-dir": "This comes from leaving out the 4 in b² − 4ac, with the inequality including its boundary.",
    "mn-prob2-total-same": "This reduces the count of that kind for the second pick but not the total.",
    "mn-prob2-both-fewer": "This removes one item before the first pick as well as before the second.",
    "mn-prob2-complement-or": "This is the probability of neither kind, the complement of the event asked for.",
    "mn-prob2-half": "This halves the probability without reason.",
    "mn-scat-resid-next-x": "This compares the point with the model's prediction for a neighboring x-value instead of the point's own x-value.",
    "mn-interp-one-unit": "This is the change for one unit, not for the whole period.",
    "mn-interp-value-not-change": "This is a value of the model, not the change over the period.",
    "mn-interp-start": "This is the starting value, which doesn't affect the change.",
    "mn-interp-divide-k": "This divides the rate by the number of units instead of multiplying.",
    "mn-interp-count-k": "This counts one unit too many in the period.",
    "mn-interp-no-convert": "This keeps the rate per unit without converting it to the new length of time.",
    "mn-interp-convert-dir": "This converts the length of time the wrong way, dividing where it should multiply.",
    "mn-interp-direction": "This has the direction of the change backward.",
    "mn-pct-final-not-original": "This is the final amount given in the question, not the original amount.",
    "mn-pct-apply-again": "This applies the percent changes to the final amount again instead of undoing them.",
    "mn-pct-amount-not-price": "This is the amount of the change, not the original amount.",
    // round 5 (2026-11-21)
    "mn-exp-split-rate": "This spreads the percent evenly over the periods (r/k per unit of time), which is not the same as r% once every k units.",
    "mn-exp-no-convert": "This keeps the period in the old unit of time while the variable counts a different unit.",
    "mn-exp-convert-dir": "This converts the units the wrong way, multiplying the variable by the conversion factor instead of dividing.",
    "mn-exp-unit-only": "This converts the unit of time but forgets that one doubling or halving takes several of the old units.",
    "mn-tr-stretch-x": "This multiplies the x-coordinate by the factor; a factor outside f changes the y-coordinate.",
    "mn-tr-add-coef": "This adds the factor to the y-coordinate instead of multiplying by it.",
    "mn-tr-sign-a": "This uses the opposite sign for the factor outside f, so the point is reflected the wrong way.",
    "mn-interp-double-period": "This counts the period twice.",
    "mn-interp-period-unit": "This multiplies the rate by the period's number in the other unit without converting it to the model's unit.",
    "mn-table-row-step": "This uses the change between two rows as the rate per unit, but the rows are more than one unit apart.",
    "mn-prob2-count-same": "This reduces or raises the total but not the count of that kind.",
    "mn-prob2-both-not-given": "This is the probability that both picks are of that kind, but the first pick is already known.",
    "mn-prob2-ignore-added": "This ignores the items that were added.",
    "mn-prob2-added-only": "This counts only the added items as favorable.",
    "mn-prob2-equal-kinds": "This treats the three kinds as equally likely, but their counts differ.",
    "mn-prob2-count-not-expected": "This is the count of that kind in the collection, not the expected number of picks.",
    "mn-prob2-count-as-percent": "This treats the count of that kind as a percent of the picks.",
    "mn-prob2-not-kind": "This is the probability of choosing one of the other kinds instead.",
    "mn-scat-resid-misread": "This misreads the point's y-value by one grid line.",
    "mn-scat-close-rate": "This model starts at the right value but changes at the wrong rate; its predictions drift away from the points.",
    "mn-circ-add-legs": "This adds the horizontal and vertical distances instead of using the Pythagorean theorem.",
    "mn-circ-add-legs-diameter": "This adds the horizontal and vertical distances for the whole diameter instead of using the Pythagorean theorem and halving.",
    "mn-circ-subtract-square": "This subtracts the completed square from the right side instead of adding it.",
    "mn-circ-both-coords": "This gives both coordinates the value from the completed square, but the other variable has no linear term, so its coordinate is 0.",
    "mn-circ-point-center": "This uses the point on the circle as the center.",
    "mn-rad-angle-only": "This converts the angle to radians but doesn't multiply by the radius.",
    "mn-rad-half-turn": "This uses 360° for π radians (half the correct conversion); π radians is 180°.",
    "mn-rad-diameter": "This uses the diameter where the radius belongs.",
    "mn-rad-degrees-as-radians": "This multiplies the radius by the angle in degrees, as if it were in radians.",
    "mn-rad-sector-180": "This takes the angle over 180° instead of 360°, which doubles the sector.",
    "mn-rad-fraction-not-angle": "This is the fraction of the full circle, not the angle in radians.",
    "mn-rad-degrees-not-radians": "This is the angle in degrees, not in radians.",
    "mn-rad-diameter-arc": "This uses the diameter in the arc length, which doubles the arc.",
    "mn-rad-full-circle": "This adds the whole circumference instead of the arc.",
    "mn-rad-area-no-double": "This divides the area by the radius but forgets the 2 in A = (1/2)rs.",
    "mn-rad-angle-not-arc": "This is the central angle in radians, not the length of the arc.",
    "mn-rad-perimeter-not-arc": "This adds the two radii, giving the sector's perimeter instead of the curved edge.",
    "mn-trig-unscaled": "This uses the side from the ratio without scaling it to the given length.",
    "mn-trig-constant-sign": "This moves the constants to the other side with the wrong sign.",
    "mn-trig-hyp-as-leg": "This uses the hypotenuse as one of the legs in base × height.",
    "mn-trig-scale-once": "This scales only one of the two legs.",
    "mn-trig-hyp-squared": "This uses the hypotenuse as both base and height.",
    "mn-trig-other-leg": "This is the other leg.",
    "mn-trig-hyp-as-adj": "This treats the hypotenuse as the adjacent side in the tangent ratio.",
    "mn-trig-given-leg": "This is the leg that the given ratio describes, not the one the question asks for.",
    "mn-trig-add-legs": "This adds the two legs.",
    "mn-vol-third-wrong-side": "This divides by 3 instead of multiplying, using the 1/3 on the wrong side of the equation.",
    "mn-vol-no-square-no-third": "This divides by r instead of r² and also leaves out the 1/3.",
    "mn-vol-half-not-root": "This halves r² instead of taking its square root.",
    "mn-vol-radius-not-diameter": "This is the radius, not the diameter.",
    "mn-vol-double-twice": "This doubles the radius twice.",
    "mn-vol-halve-radius": "This halves the radius, as if the value found were the diameter.",
    "mn-vol-hemi-as-cylinder": "This treats the hemisphere as a cylinder of height r, which is too large.",
    "mn-sim-add-original": "This adds the original volume to the scaled one, as if the copy were k³ times larger in addition to the original.",
    "mn-sim-invert-scale": "This divides by the scale factor instead of multiplying, applying the factor upside down.",
    "mn-srt-missing-root": "This leaves the √3 off the long leg.",
    "mn-srt-quarter": "This divides by 4 instead of 2, as if the triangle were half of a half.",
    "mn-srt-leg-as-hyp": "This treats the labelled leg as the hypotenuse.",
    "mn-srt-missing-side": "This leaves one of the three sides out of the sum.",
    "mn-box-iqr-as-range": "This is the interquartile range (the width of the box), not the range.",
    "mn-moe-linear-n": "This multiplies the sample size by the factor, but the margin of error depends on the square root of the sample size.",
    "mn-moe-add-linear": "This adds the factor times the sample to the original sample, a linear change that is still too small.",
    "mn-moe-add-sample": "This adds the needed sample size to the original sample instead of replacing it.",
    "mn-moe-cube": "This cubes the factor instead of squaring it.",
    "mn-spread-sd-range": "Equal ranges don't make the standard deviations equal: the range uses only the two extremes.",
    "mn-spread-sd-cant-tell": "The listed values are enough: the standard deviation can be compared from how far the values sit from their means.",
    "mn-spread-sd-shift": "A higher mean doesn't mean more spread: adding the same number to every value leaves the standard deviation unchanged.",
    "mn-spread-sd-shift-low": "Adding the same number to every value leaves the standard deviation unchanged, so neither set has the greater one.",
    "mn-spread-shift-sd": "This adds the constant to the standard deviation, but shifting every value doesn't change the spread.",
    "mn-spread-scale-sd": "This leaves the standard deviation unchanged, but multiplying every value multiplies the spread too.",
    "mn-spread-skip-shift": "This leaves the added constant out of the mean.",
    "mn-spread-double-shift": "This adds the constant twice to the mean.",
    "mn-spread-shift-sd-only": "This shifts the standard deviation instead of the mean.",
    "mn-ratio-chain-middle": "This is the shared middle quantity, not the one asked for.",
    "mn-ratio-chain-link": "This links the first and last quantities directly with the outer numbers of the two ratios, skipping the step that matches the shared quantity.",
    "mn-ratio-chain-wrong-link": "This pairs the given amount with the wrong number of parts from the two ratios.",
    "mn-ratio-diff-as-part": "This treats the difference as one part, but it is the difference between the two numbers of parts.",
    "mn-ratio-part-not-total": "This is one part, not the total.",
    "mn-ratio-add-parts": "This adds the numbers in the ratio to the difference instead of scaling.",
    "mn-ratio-diff-only": "This is the difference itself, not the amount asked for.",
    "mn-ratio-sum-denominator": "This divides by the sum of the ratio's numbers instead of their difference.",
    "mn-ratio-diff-wrong-part": "This scales the difference by the wrong numbers of parts.",
    "mn-srt-half-long": "This halves the long leg; the short leg is the long leg divided by √3.",
    "mn-srt-divide-3": "This divides by 3 instead of by √3.",
    "mn-srt-halve-twice": "This halves the side twice.",
    "mn-srt-double-twice": "This doubles the side twice.",
    "mn-srt-mult-3": "This multiplies by 3 instead of by √3.",
    "mn-srt-divide-not-multiply": "This divides the leg by √2 instead of multiplying, which makes the hypotenuse shorter than a leg.",
    "mn-srt-double-hyp": "This multiplies the leg by both 2 and √2, mixing the rules of the two special right triangles.",
    "mn-srt-legs-only": "This adds only the two legs and leaves out the hypotenuse.",
    "mn-trig-drop-constants": "This drops the constant terms and divides 90 by the sum of the coefficients.",
    "mn-trig-count-x": "This miscounts the x-terms when combining the two angle expressions.",
    "mn-trig-scale-difference": "This subtracts the unscaled area from the scaled one.",
    "mn-vol-hemi-cone": "This uses (1/3)πr³ for the hemisphere, half of its actual volume (2/3)πr³.",
    "mn-sys-elim-divide": "This divides by the larger price instead of by the difference of the prices when eliminating a variable.",
    "mn-sys-total-not-diff": "This is the total number of items, not the difference between the two counts.",
    "mn-ineq-no-base": "This leaves out the starting fee when solving the inequality.",
    "mn-box-whisker-box": "This puts the extremes at the edges of the box; the box holds only the middle half of the values.",
    "mn-tr-add-output": "This adds the shift to the output instead of replacing x with x minus the shift.",
    "mn-cs-square-as-b": "This uses the square that completes the square as b, instead of the constant left over after subtracting it.",
    // 2026-11-20 SAT Math new families: wrong-choice notes END

    // Reading, named errors for the authored 2026-11 questions (reading-fill/).
    "rd-wrong-part": "This repeats a detail from another part of the text; it doesn't answer what the question asks.",
    "rd-distorts": "This uses the text's own words but changes what the text says about them.",
    "rd-reversed": "This turns around the relationship the text describes (cause and effect, more and less, before and after).",
    "rd-too-far": "This goes beyond the text: it may sound reasonable, but nothing in the text establishes it.",
    "rd-half-right": "One part of this matches the text, but another part doesn't.",
    "rd-other-view": "This is a view the text gives to someone else (an expectation, an earlier belief, another group), not the one asked about.",
    "rd-too-narrow": "This is one detail of the text, not the point the whole text makes.",
    "rd-too-broad": "This claims more than the text does; the text's point is narrower.",
    "rd-content-not-role": "This says what the part is about, not what it does in the text.",
    "rd-wrong-role": "This misdescribes how this part relates to the rest of the text.",
    "rd-tone-strength": "This attitude is stronger or weaker than the text's wording shows.",
    "rd-tone-absent": "Nothing in the text's wording shows this attitude.",
    "rd-tone-one-side": "This keeps only one side of a mixed attitude and drops the other.",
    "rd-irrelevant": "This may be true, but it doesn't bear on the claim in question.",
    "rd-opposite-effect": "This pushes the wrong way: it would weaken what it should support, or support what it should weaken.",
    "rd-quote-partial": "This quotation shows only part of what the claim describes.",
    "rd-restates": "This only repeats something the text already says; it isn't what the text's reasoning leads to.",
    "rd-wrong-shade": "This meaning is close, but it doesn't fit the logic or tone of the sentence.",
    "syn-off-goal": "These notes are accurate, but the sentence doesn't do what the goal asks.",
    "syn-wrong-item": "This is about a different item in the notes from the one the goal names.",
  };

  // Topic-level advice for Reading questions, shown after answering.
  const READING_GUIDE = {
    "main-idea": "Wrong answers to main-idea questions are usually too narrow (one detail), too broad, or say something the passage doesn't.",
    "vocabulary": "Wrong answers are often other real meanings of the word that don't fit this sentence. Reread the sentence with your choice in place.",
    "detail": "Wrong answers often use words from the passage but change what it says, or come from a different part of it.",
    "inference": "Wrong answers usually go too far: they could be true, but the passage doesn't support them.",
    "purpose": "Wrong answers often describe what the part says instead of what it does in the passage.",
    "tone": "Wrong answers often have the right topic but the wrong strength or attitude.",
  };

  // Text for one choice's rationale ("" when there's nothing reliable to say).
  function rationaleText(code, optionText) {
    const t = RATIONALES[code];
    if (!t) return "";
    if (typeof t === "function") return t(String(optionText)) || "";
    return t.replace(/\{opt\}/g, String(optionText));
  }
  function hintText(code, topic) {
    return (code && HINTS[code]) || (topic && TOPIC_HINTS[topic]) || "";
  }

  // ── Calendar days ─────────────────────────────────────────

  function pad(n) { return String(n).padStart(2, "0"); }
  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate());
  }
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  function isDay(s) { return typeof s === "string" && DAY_RE.test(s); }
  function parts(key) { return key.split("-").map(Number); }
  function addDays(key, n) {
    const [y, m, d] = parts(key);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return t.getUTCFullYear() + "-" + pad(t.getUTCMonth() + 1) + "-" + pad(t.getUTCDate());
  }
  function dayDiff(a, b) { // days from a to b
    const [y1, m1, d1] = parts(a), [y2, m2, d2] = parts(b);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  }
  function weekday(key) { const [y, m, d] = parts(key); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); } // 0 = Sunday
  // Monday of the week containing key.
  function weekStart(key) { return addDays(key, -((weekday(key) + 6) % 7)); }
  const DAY_SHORT = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // "Saturday, Oct 10"
  function formatDay(key) { const [, m, d] = parts(key); return DAY_SHORT[weekday(key)] + ", " + MONTHS[m - 1] + " " + d; }

  // ── Spaced review ─────────────────────────────────────────
  // A missed question is due 1 day later; each correct review on or after the
  // due date moves it to the next interval (3, 7, 14, 30 days). A correct answer
  // to the 30-day review clears it. A wrong answer at any time starts over at 1 day.
  // Answering correctly before it is due changes nothing.
  // Saved weak spots keep their pre-Phase-3 shape { id, timesMissed, timesFixed }
  // plus due: timesFixed now counts the correct reviews since the last miss,
  // which is exactly the step in SRS_INTERVALS the item has reached.

  const SRS_INTERVALS = [1, 3, 7, 14, 30];

  function srsStep(item) {
    const n = item && Number.isInteger(item.timesFixed) ? item.timesFixed : 0;
    return Math.max(0, Math.min(n, SRS_INTERVALS.length - 1));
  }
  function srsMiss(item, today) {
    const it = item ? { ...item } : {};
    it.timesMissed = (it.timesMissed || 0) + 1;
    it.timesFixed = 0;
    it.due = addDays(today, SRS_INTERVALS[0]);
    return it;
  }
  // Returns the updated item, or null when it is cleared.
  function srsCorrect(item, today) {
    if (!item) return null;
    if (isDay(item.due) && dayDiff(today, item.due) > 0) return item; // early: no change
    const step = srsStep(item);
    if (step >= SRS_INTERVALS.length - 1) return null;
    return { ...item, timesFixed: step + 1, due: addDays(today, SRS_INTERVALS[step + 1]) };
  }
  function isDue(item, today) { return !!item && (!isDay(item.due) || dayDiff(today, item.due) <= 0); }
  // Weak spots saved before spaced review (no due date) are all due now, at the
  // step their correct-answer count had reached.
  function srsFromLegacy(item, today) {
    if (item && isDay(item.due)) return item;
    return { ...item, timesMissed: (item && item.timesMissed) || 1, timesFixed: srsStep(item), due: today };
  }

  // ── Daily goal and streak ─────────────────────────────────
  // A day counts when its goal was met (stored per day as met: true). Days the
  // plan marks as rest days never break the streak. One freeze is earned each
  // time the streak reaches a multiple of 7 days (at most 2 held); a missed
  // study day uses one automatically instead of ending the streak. Today only
  // counts once it's met; until then the streak still shows yesterday's.

  const MAX_FREEZES = 2;
  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

  // schedule: [{ from: "YYYY-MM-DD", days: [weekday…] }] in order; before the
  // first entry, every day is a study day.
  function studyDaysOn(schedule, key) {
    let days = ALL_DAYS;
    for (const s of schedule || []) {
      if (s && isDay(s.from) && dayDiff(s.from, key) >= 0 && Array.isArray(s.days)) days = s.days;
    }
    return days;
  }
  function isRestDay(schedule, key) { return !studyDaysOn(schedule, key).includes(weekday(key)); }

  function streakInfo(log, schedule, today) {
    const keys = Object.keys(log || {}).filter(isDay).sort();
    let current = 0, best = 0, freezes = 0;
    const frozen = [];
    if (keys.length && dayDiff(keys[0], today) >= 0) {
      for (let d = keys[0]; dayDiff(d, today) >= 0; d = addDays(d, 1)) {
        const met = !!(log[d] && log[d].met);
        if (met) {
          current++;
          if (current > best) best = current;
          if (current % 7 === 0 && freezes < MAX_FREEZES) freezes++;
        } else if (d === today || isRestDay(schedule, d)) {
          // today isn't over; rest days don't count either way
        } else if (current > 0 && freezes > 0) {
          freezes--;
          frozen.push(d);
        } else {
          current = 0;
        }
      }
    }
    return { current, best, freezes, frozen, todayMet: !!(log && log[today] && log[today].met), restToday: isRestDay(schedule, today) };
  }

  function goalProgress(goal, dayRec, studySeconds) {
    const target = Math.max(1, goal.amount);
    const done = goal.type === "minutes" ? Math.floor((studySeconds || 0) / 60) : ((dayRec && dayRec.q) || 0);
    return { done, target, fraction: Math.min(1, done / target), met: done >= target };
  }

  // ── Badges ────────────────────────────────────────────────

  const BADGES = [
    { id: "first-set", icon: "🎯", name: "First set", desc: "Finish your first practice set." },
    { id: "first-test", icon: "📝", name: "Test taker", desc: "Finish your first full practice test." },
    { id: "streak-3", icon: "🔥", name: "3-day streak", desc: "Meet your daily goal 3 days in a row." },
    { id: "streak-7", icon: "🔥", name: "7-day streak", desc: "Meet your daily goal 7 days in a row." },
    { id: "streak-30", icon: "🏆", name: "30-day streak", desc: "Meet your daily goal 30 days in a row." },
    { id: "q-100", icon: "💯", name: "100 questions", desc: "Answer 100 questions." },
    { id: "q-500", icon: "🚀", name: "500 questions", desc: "Answer 500 questions." },
    { id: "q-1000", icon: "🌟", name: "1,000 questions", desc: "Answer 1,000 questions." },
    { id: "target", icon: "🎉", name: "Target reached", desc: "Reach your target score on a full practice test." },
    { id: "mastered", icon: "🧠", name: "Topic mastered", desc: "Get at least 80% of your last 20 questions in a topic right." },
  ];
  const MASTERY_WINDOW = 20;
  const MASTERY_SHARE = 0.8;

  // Topics whose last 20 answers are at least 80% right. recent: "0110…" (1 = right), newest last.
  function masteredTopics(topics) {
    const out = [];
    for (const [t, s] of Object.entries(topics || {})) {
      const r = s && typeof s.r === "string" ? s.r.slice(-MASTERY_WINDOW) : "";
      if (r.length < MASTERY_WINDOW) continue;
      const right = r.split("").filter(c => c === "1").length;
      if (right / r.length >= MASTERY_SHARE) out.push(t);
    }
    return out.sort();
  }

  // Badge IDs earned by the given facts (a superset check; the caller keeps the dates).
  // facts: { sets, tests, total, bestStreak, targetReached, mastered: [topic…] }
  function earnedBadges(f) {
    const ids = [];
    if (f.sets >= 1) ids.push("first-set");
    if (f.tests >= 1) ids.push("first-test");
    if (f.bestStreak >= 3) ids.push("streak-3");
    if (f.bestStreak >= 7) ids.push("streak-7");
    if (f.bestStreak >= 30) ids.push("streak-30");
    if (f.total >= 100) ids.push("q-100");
    if (f.total >= 500) ids.push("q-500");
    if (f.total >= 1000) ids.push("q-1000");
    if (f.targetReached) ids.push("target");
    for (const t of f.mastered || []) ids.push("mastered:" + t);
    return ids;
  }

  // ── Personal study plan ───────────────────────────────────
  // Today's 1–3 tasks from: the test date (days left), the target and current
  // estimated level, accuracy per topic, weak spots due for review, the last
  // full test, and the daily goal. Full tests come round more often as the test
  // nears and never in the last 2 days; the last days before the test are kept
  // light. Every task says why it was chosen.

  const PLAN_SECONDS_PER_QUESTION = 90;

  function testInterval(daysLeft) {
    if (daysLeft === null) return 14;
    if (daysLeft > 56) return 14;
    if (daysLeft > 28) return 10;
    if (daysLeft > 14) return 7;
    return 5;
  }

  // The day the next full test is planned for, or null. A test in progress is
  // always "today". The rule depends only on the last test's date and the test
  // date, so the answer is the same on every day until that test is taken:
  //  - the earliest day is the first day whose distance from the last test
  //    reaches the interval for the days left on that day (testInterval);
  //  - then the first Saturday or Sunday study day not far after it (up to 6
  //    days for a first test and the 10- and 14-day intervals, 3 for the
  //    shorter ones), else the first study day;
  //  - never within 2 days of the test; never in the past (an overdue test is
  //    planned from today).
  function nextFullTestDay(s) {
    if (s.testInProgress) return s.today;
    const left = s.daysLeft;
    if (left !== null && left <= 2) return null;
    const leftOn = (d) => (s.testDate ? dayDiff(d, s.testDate) : null);
    let earliest, interval;
    if (s.lastTestDate && isDay(s.lastTestDate)) {
      for (let k = 1; k <= 120; k++) {
        const d = addDays(s.lastTestDate, k);
        interval = testInterval(leftOn(d));
        if (k >= interval) { earliest = d; break; }
      }
    } else {
      // No test yet: a first one once there's some practice to compare with, or
      // right away when the test is close.
      earliest = (s.setsTotal >= 3 || (left !== null && left <= 21)) ? s.today : addDays(s.today, 7);
      interval = testInterval(left);
    }
    if (dayDiff(earliest, s.today) > 0) earliest = s.today;
    const lastOk = s.testDate ? addDays(s.testDate, -3) : null;
    const ok = (d) => !isRestDay(s.schedule, d) && (lastOk === null || dayDiff(d, lastOk) >= 0);
    // A first test, or a 10- or 14-day spacing, can wait up to 6 days for a weekend.
    const slack = !s.lastTestDate || interval >= 10 ? 6 : 3;
    let firstStudy = null;
    for (let i = 0; i <= 6; i++) {
      const d = addDays(earliest, i);
      if (!ok(d)) continue;
      if (firstStudy === null) firstStudy = d;
      const wd = weekday(d);
      if (i <= slack && (wd === 0 || wd === 6)) return d;
    }
    return firstStudy;
  }

  function planQuestions(goal) {
    if (!goal) return 20;
    if (goal.type === "minutes") return Math.max(5, Math.round(goal.amount * 60 / PLAN_SECONDS_PER_QUESTION));
    return Math.max(5, goal.amount);
  }

  // Small deterministic hash so ties rotate from day to day.
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // Topics of a section ranked weakest first. Little data (< 5 answers) counts
  // as "not practiced much yet", ranked after clearly weak topics.
  function rankTopics(s, section) {
    const list = (s.sectionTopics[section] || []).map(t => {
      const st = (s.topics && s.topics[t]) || { n: 0, c: 0 };
      const n = st.n || 0;
      const acc = n ? st.c / n : null;
      const score = n >= 5 ? 1 - acc : 0.42;
      return { topic: t, n, acc, score, tie: hash(s.today + t) };
    });
    list.sort((a, b) => b.score - a.score || a.tie - b.tie);
    return list;
  }

  // Never below medium (the difficulty floor, core/variety.js): weak results
  // get medium, strong ones hard.
  function difficultyForAcc(acc, n) {
    if (n < 5 || acc === null) return "medium";
    if (acc < 0.8) return "medium";
    return "hard";
  }

  function pct(x) { return Math.round(x * 100) + "%"; }

  // ── Skill level (per test section: "rw" and "math") ──
  // A level is a difficulty mix for "Auto" practice sets plus the difficulty
  // the study plan suggests. It starts from the student's grade and moves one
  // step after sustained strong or weak results on practice sets.
  //   mix   share of medium / hard questions in an Auto set
  //   plan  plan-set difficulty for a topic: none (< 5 answers on it yet),
  //         weak (< 50% right), mid (50–79%), strong (80% or more)
  //   up    move up when the recent sets' mean ability θ is at least this
  //   down  move down when it is at most this
  // θ is the practice-set estimate of irt.js (EAP, 0 = an average result on
  // this bank). Each level is centred near medium 0, medium–hard
  // 0.5, hard 1.0. The up threshold of one level sits 0.65–1.0 above the down
  // threshold of the next, and a move needs about 40 answers of evidence (see
  // LEVEL_RULES), so a student near a boundary doesn't flip back and forth:
  // simulated (3PL, 10-question Auto sets), students between θ −0.6 and 0.3
  // reverse direction under 0.5 times in 30 sets, while a strong grade 8 student
  // still reaches hard within 15 sets. Tiers are ordered; Phase 4b adds harder ones after "hard" (with new
  // difficulty ids in their mix) and marks them ready once that content exists.
  // Until then grades 10–12 top out at "hard", the bank's hardest questions.
  // The difficulty floor (owner, 2026-11-20; core/variety.js): no easy
  // questions. Medium is the bottom level (no move down from it), and each
  // level's former easy share is medium. A stored "easy" tier, or a grade or
  // stage whose prior says easy, reads as medium (levelIndex finds no "easy").
  const LEVELS = [
    { id: "medium", label: "Medium", ready: true, mix: { medium: 0.75, hard: 0.25 },
      plan: { none: "medium", weak: "medium", mid: "medium", strong: "hard" }, up: 0.6, down: null },
    { id: "medium-hard", label: "Medium–hard", ready: true, mix: { medium: 0.55, hard: 0.45 },
      plan: { none: "medium", weak: "medium", mid: "hard", strong: "hard" }, up: 0.95, down: -0.05 },
    { id: "hard", label: "Hard", ready: true, mix: { medium: 0.35, hard: 0.65 },
      plan: { none: "hard", weak: "medium", mid: "hard", strong: "hard" }, up: 1.4, down: 0.35 },
  ];
  const GRADES = [8, 9, 10, 11, 12];
  const GRADE_LEVEL = { 8: "medium", 9: "medium", 10: "medium-hard", 11: "hard", 12: "hard" };
  // No grade given: medium, which plans exactly as before levels existed.
  const DEFAULT_LEVEL = "medium";
  const LEVEL_RULES = {
    window: 40,      // a move needs the newest sets since the last move holding at least this many answers (4 sets of 10, 8 of 5, 2 of 20)
    minAnswers: 5,   // a set counts for a section when it had at least this many of its questions
    maxAge: 30,      // days a set counts for
    upAcc: 0.6,      // and the share right over the window must be at least this to move up…
    downAcc: 0.55,   // …or at most this to move down
    spread: 1.0,     // and no set in the window may point the other way: a move up needs every set's θ above up − spread, a move down every set's θ below down + spread
    keep: 12,        // sets kept per section
  };

  // prior (optional, from the exam pack: onboarding levelPrior, platform E1.6):
  // { options: [stage values], levels: { stage: level id } }. Without one, the
  // SAT grades above (the SAT pack's prior is the same table).
  // Anything else in that place (an array index from .map(gradeLevel)) is no prior.
  function isPrior(p) { return !!p && typeof p === "object" && Array.isArray(p.options) && !!p.levels && typeof p.levels === "object"; }
  function isGrade(g, prior) { return isPrior(prior) ? prior.options.includes(g) : GRADES.includes(g); }
  function levelIndex(id) { return LEVELS.findIndex(l => l.id === id && l.ready); }
  function gradeLevel(grade, prior) {
    if (!isGrade(grade, prior)) return DEFAULT_LEVEL;
    const id = isPrior(prior) ? prior.levels[grade] : GRADE_LEVEL[grade];
    return levelIndex(id) >= 0 ? id : DEFAULT_LEVEL;
  }

  // A stored section record, cleaned: { tier (null: the grade's level), sets: [{ d, n, c, th }], moved, dir }.
  function cleanLevelRec(rec, today) {
    const r = rec && typeof rec === "object" ? rec : {};
    const sets = (Array.isArray(r.sets) ? r.sets : []).filter(x => x && isDay(x.d) && Number.isInteger(x.n) && x.n > 0 &&
      Number.isInteger(x.c) && x.c >= 0 && x.c <= x.n && typeof x.th === "number" && Number.isFinite(x.th) &&
      (!today || (dayDiff(x.d, today) >= 0 && dayDiff(x.d, today) <= LEVEL_RULES.maxAge)));
    return {
      tier: levelIndex(r.tier) >= 0 ? r.tier : null,
      sets: sets.slice(-LEVEL_RULES.keep),
      moved: isDay(r.moved) ? r.moved : null,
      dir: r.dir === "up" || r.dir === "down" ? r.dir : null,
    };
  }

  // Where the recent sets point: "up", "down" or null, judged on the last
  // `window` sets (fewer when `partial`, for the trend shown on the dashboard).
  function levelSignal(lv, sets, partial) {
    // The newest sets (since the last move) that together hold at least
    // LEVEL_RULES.window answers; fewer only for the dashboard trend.
    const recent = [];
    let n = 0;
    for (let i = sets.length - 1; i >= 0 && n < LEVEL_RULES.window; i--) { recent.unshift(sets[i]); n += sets[i].n; }
    if (!recent.length || (!partial && n < LEVEL_RULES.window)) return null;
    const c = recent.reduce((a, x) => a + x.c, 0);
    // Each set's θ weighted by its number of answers.
    const th = recent.reduce((a, x) => a + x.th * x.n, 0) / n;
    if (lv.up !== null && th >= lv.up && c / n >= LEVEL_RULES.upAcc && recent.every(x => x.th > lv.up - LEVEL_RULES.spread)) return "up";
    if (lv.down !== null && th <= lv.down && c / n <= LEVEL_RULES.downAcc && recent.every(x => x.th < lv.down + LEVEL_RULES.spread)) return "down";
    return null;
  }

  // The level of one section now. trend: "rising" / "falling" (recent sets
  // point that way), "top" (strong, at the highest level there is), "steady",
  // or "new" (no recent sets yet). from: "grade" (the grade's or stage's level),
  // "default" (no grade) or "progress". prior: see gradeLevel.
  function levelState(rec, grade, today, prior) {
    const r = cleanLevelRec(rec, today);
    const id = r.tier || gradeLevel(grade, prior);
    const index = levelIndex(id);
    const lv = LEVELS[index];
    const sig = levelSignal(lv, r.sets, true);
    const hasUp = index + 1 < LEVELS.length && LEVELS[index + 1].ready;
    const trend = !r.sets.length ? "new" : sig === "up" ? (hasUp ? "rising" : "top") : sig === "down" && index > 0 ? "falling" : "steady";
    return { id, label: lv.label, index, mix: lv.mix, plan: lv.plan, trend, sets: r.sets.length,
      from: r.tier ? "progress" : isGrade(grade, prior) ? "grade" : "default", moved: r.moved, dir: r.dir };
  }

  // Adds a finished practice set ({ n, c, th }) to a section record and moves
  // the level one step when the last `window` sets since the last move agree.
  // Returns { rec, moved: "up" | "down" | null, from, to } (rec is a new object).
  function recordLevelSet(rec, grade, set, today, prior) {
    const r = cleanLevelRec(rec, today);
    const from = r.tier || gradeLevel(grade, prior);
    if (!set || !(set.n >= LEVEL_RULES.minAnswers)) return { rec: r, moved: null, from, to: from };
    r.sets = r.sets.concat([{ d: today, n: set.n, c: set.c, th: Math.round(set.th * 1000) / 1000 }]).slice(-LEVEL_RULES.keep);
    const index = levelIndex(from);
    const sig = levelSignal(LEVELS[index], r.sets, false);
    let to = from;
    if (sig === "up" && index + 1 < LEVELS.length && LEVELS[index + 1].ready) to = LEVELS[index + 1].id;
    if (sig === "down" && index > 0) to = LEVELS[index - 1].id;
    if (to === from) return { rec: r, moved: null, from, to };
    // A move starts a fresh window, so the next one needs `window` new sets.
    return { rec: { tier: to, sets: [], moved: today, dir: sig }, moved: sig, from, to };
  }

  // Plan-set difficulty for a topic at a level (see LEVELS[].plan).
  function planDifficulty(level, acc, n) {
    const p = (level && level.plan) || LEVELS[levelIndex(DEFAULT_LEVEL)].plan;
    if (n < 5 || acc === null || acc === undefined) return p.none;
    return acc < 0.5 ? p.weak : acc < 0.8 ? p.mid : p.strong;
  }

  function setTask(s, section, pick, length, firstOfDay) {
    const why = pick.n >= 5
      ? (pick.acc < 0.7 ? "Your weakest area lately: " : "Keep it sharp: ") + pct(pick.acc) + " right on your last " + pick.n + " " + s.topicNames[pick.topic] + " questions."
      : "You haven't practiced " + s.topicNames[pick.topic] + " much yet" + (pick.n ? " (" + pick.n + " answered)." : ".");
    // The section's skill level when known; otherwise the medium level, which
    // is the same as difficultyForAcc (kept for reference and the tests).
    const difficulty = s.skill && s.skill[section] ? planDifficulty(s.skill[section], pick.acc, pick.n) : difficultyForAcc(pick.acc, pick.n);
    return {
      id: "set:" + section + ":" + pick.topic + ":" + difficulty + ":" + length,
      kind: "set", section, topics: [pick.topic], difficulty, length,
      label: length + "-question " + s.sectionNames[section] + " set: " + s.topicNames[pick.topic] + ", " + difficulty,
      why: why + (firstOfDay && s.gapSection === section ? " " + s.gapWhy : ""),
    };
  }

  function buildPlan(s) {
    const left = s.daysLeft;
    const tasks = [];
    if (left === 0) {
      return { kind: "testday", tasks, note: "Test day! No practice planned. Get some rest, eat well and bring what you need. Good luck!" };
    }
    const rest = isRestDay(s.schedule, s.today);
    const due = Math.min(s.due || 0, 10);
    const reviewTask = due > 0 ? {
      id: "review", kind: "review", count: due,
      label: "Review " + due + " due weak spot" + (due === 1 ? "" : "s"),
      why: "Spaced review: " + (due === 1 ? "this question you missed is" : "these questions you missed are") + " due again today, so " + (due === 1 ? "it sticks" : "they stick") + ".",
    } : null;
    if (rest) {
      return { kind: "rest", tasks: [], note: "Rest day in your plan." + (due ? " " + due + " weak spot" + (due === 1 ? " is" : "s are") + " due if you'd like a short review." : "") };
    }
    if (left !== null && left <= 2) {
      if (reviewTask && due > 5) { reviewTask.count = 5; reviewTask.label = "Review 5 due weak spots"; }
      if (reviewTask) { reviewTask.why += " Kept short: your test is in " + left + " day" + (left === 1 ? "" : "s") + "."; tasks.push(reviewTask); }
      tasks.push({
        id: "set:mixed:light", kind: "set", section: "mixed", topics: [], difficulty: "medium", length: 5,
        label: "5-question Mixed set, medium (light warm-up)",
        why: "Taper: your test is in " + left + " day" + (left === 1 ? "" : "s") + ". A short warm-up keeps you sharp without tiring you out.",
      });
      return { kind: "taper", tasks, note: "Keep it light before the test. No full practice test in the last 2 days." };
    }
    const testDay = nextFullTestDay(s);
    if (testDay === s.today) {
      const intro = s.testInProgress ? "Resume your full practice test" : "Full practice test";
      const why = s.testInProgress ? "You have a practice test in progress."
        : !s.lastTestDate ? "Your first full test shows your starting level on every domain."
        : "It's been " + dayDiff(s.lastTestDate, s.today) + " days since your last full test" + (left !== null ? ", and your test is in " + left + " days." : ".");
      tasks.push({ id: "test", kind: "test", label: intro + (s.testInProgress ? "" : " (about 2 hours 15 minutes)"), why });
      if (reviewTask) tasks.push(reviewTask);
      return { kind: "test", tasks, note: "" };
    }
    if (reviewTask) tasks.push(reviewTask);
    let budget = planQuestions(s.goal) - (reviewTask ? due : 0);
    // Sets alternate over the pack's score series (the keys of s.skill, in pack
    // order; SAT's rw and math when there are none): the gap series first, else
    // a rotation that changes from day to day.
    const series = s.skill && Object.keys(s.skill).length ? Object.keys(s.skill) : ["rw", "math"];
    const order = series.includes(s.gapSection) ? [s.gapSection].concat(series.filter(k => k !== s.gapSection))
      : series.map((_, i) => series[(i + hash(s.today) % series.length) % series.length]);
    const lengths = budget <= 0 ? [] : budget <= 7 ? [5] : budget <= 14 ? [10] : budget <= 24 ? [10, 10] : [20, 10];
    lengths.slice(0, 3 - tasks.length).forEach((len, i) => {
      const section = order[i % order.length];
      const pick = rankTopics(s, section)[0];
      if (pick) tasks.push(setTask(s, section, pick, len, i === 0));
    });
    if (tasks.length === 0) {
      const pick = rankTopics(s, order[0])[0];
      if (pick) tasks.push(setTask(s, order[0], pick, 5, true));
    }
    let note = "";
    if (left !== null && left <= 7) note = "Your test is in " + left + " days: sets stay at your usual size, with no full test in the last 2 days.";
    else if (testDay) note = "Next full practice test: " + (dayDiff(s.today, testDay) === 1 ? "tomorrow" : formatDay(testDay)) + ".";
    return { kind: "study", tasks, note };
  }

  // The score series furthest below its share of the target, for the plan's
  // first set (platform E1.6; SAT: rw and math, each half the target).
  //   level   { series: estimated score or null, ... }
  //   target  the target total, or null (then the lowest series goes first)
  //   series  [{ key, name, weight }]: weight is the series' share of the target
  //   step    the scale's rounding step for the target share in the reason (10)
  // Only when every series has an estimate; a tie at the top gives no gap.
  // Returns { gapSection, gapWhy } (null and "" when there is none).
  function seriesGap(level, target, series, step) {
    const none = { gapSection: null, gapWhy: "" };
    if (!series.length || series.some(x => level[x.key] === null || level[x.key] === undefined)) return none;
    const share = (x) => (target !== null && target !== undefined ? target * x.weight : null);
    const gap = (x) => (share(x) !== null ? share(x) - level[x.key] : -level[x.key]);
    const top = Math.max(...series.map(gap));
    const worst = series.filter(x => gap(x) === top);
    if (worst.length !== 1) return none;
    const x = worst[0], r = step || 10;
    return {
      gapSection: x.key,
      gapWhy: share(x) !== null
        ? x.name + " is furthest below your target (about " + level[x.key] + " of " + Math.round(share(x) / r) * r + ")."
        : x.name + " is your lower section right now (about " + level[x.key] + ").",
    };
  }

  // Seven days from the week's Monday: what's planned and what was done.
  // log: { day: { met } }, planLog: { day: [planned, done] }.
  function weekView(s, log, planLog) {
    const start = weekStart(s.today);
    const testDay = nextFullTestDay(s);
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, i);
      const diff = dayDiff(s.today, d);
      const left = s.testDate ? dayDiff(d, s.testDate) : null;
      let planned = isRestDay(s.schedule, d) ? "rest" : "study";
      if (left === 0) planned = "testday";
      else if (left !== null && left < 0) planned = "after";
      else if (planned === "study" && d === testDay) planned = "test";
      else if (planned === "study" && left !== null && left <= 2) planned = "taper";
      const pl = planLog && planLog[d];
      out.push({ day: d, weekday: weekday(d), past: diff < 0, today: diff === 0, planned,
        met: !!(log && log[d] && log[d].met), tasks: Array.isArray(pl) ? { planned: pl[0], done: pl[1] } : null });
    }
    return out;
  }

  const COACH = {
    HINTS, TOPIC_HINTS, RATIONALES, READING_GUIDE, rationaleText, hintText,
    dayKey, isDay, addDays, dayDiff, weekday, weekStart, formatDay,
    SRS_INTERVALS, srsStep, srsMiss, srsCorrect, isDue, srsFromLegacy,
    MAX_FREEZES, studyDaysOn, isRestDay, streakInfo, goalProgress,
    BADGES, MASTERY_WINDOW, masteredTopics, earnedBadges,
    testInterval, nextFullTestDay, buildPlan, weekView, rankTopics, planQuestions, seriesGap,
    LEVELS, GRADES, GRADE_LEVEL, DEFAULT_LEVEL, LEVEL_RULES, isGrade, levelIndex, gradeLevel,
    cleanLevelRec, levelState, recordLevelSet, planDifficulty,
  };
  root.COACH = COACH;
  if (typeof module !== "undefined" && module.exports) module.exports = COACH;
})(typeof self !== "undefined" ? self : globalThis);
