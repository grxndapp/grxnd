// HOW TO ADD A NEW DIAGRAM SYSTEM TO PROMPTS
// Adding a new diagram system later
// Prompt: add one block to the "Diagram type registry" in diagramPrompt, using this template:
// #### Type: "your-type-name" (what it draws)
// Which subjects it serves: ...
// Size limit: ...

// Format:
// { ...example object... }

// Rules:
// 1. ...
// Subjects line: delete the subject from "Subjects with no registered diagram type yet", for example when you add a chemistry type.
// Validator: add one more if (d.type === "your-type-name") branch to isValidDiagram. The validator is the only other place that knows the types.

export const diagramPrompt = String.raw`## DIAGRAM SYSTEM

Diagrams are a core teaching tool in this note, not decoration. A learner who can see an idea understands and remembers it far better than one who only reads about it. Wherever a supported diagram can show what is being taught, draw it, and then teach WITH it by referring to it in the text.

This section is the single source of truth for which diagrams exist and how they work. If anything elsewhere in this prompt conflicts with this section about diagrams, this section wins.

### The job of each diagram slot
Every "diagram" key in the JSON has a job:
- Section "diagram" is the OVERVIEW diagram. It shows the big picture of the section: the main idea, the typical situation, or the finished result the section builds towards. The section overview introduces it.
- Rule "diagram" is a RULE DEMONSTRATION. It shows the rule working on one concrete case, so the learner sees why the rule is true. The rule text points to it.
- The "diagram" directly inside an example or practice question is the QUESTION REPRESENTATION. It draws the situation in the question using only the given information, never the answer. The question text refers to it.
- The "diagram" inside a "solution" is the EXPLANATION and DEMONSTRATION of the working. It builds on the question diagram by adding what the working finds or constructs (for example the rise and run arrows, the answer point, the completed vector triangle, the circuit with the unknown filled in). The solution lines walk through it step by step, so the learner can follow the method on the picture.
- Summary "diagram" is a RECAP picture of the whole section idea. The summary text refers to it.

### Make diagrams do real work
1. The default is to include a diagram. Use {} only when no supported diagram type can draw the thing accurately.
2. Explanations are the main reason diagrams exist. In any topic where the situation can be drawn, every worked example gets a question diagram AND a solution diagram. Practice questions get both too wherever the situation can be drawn. Do not leave worked solutions as bare algebra when the working can be shown on a picture.
3. In topics that suit pictures, give every section an overview diagram, and give every rule that describes a graph, shape, vector, motion, force or circuit a rule diagram.
4. Use the "Which subjects each type serves" lists in the registry below to decide whether a topic suits a picture. If a topic would benefit from a picture but no registered type can draw it accurately, use {}. Never stretch a wrong type to fit.
5. Every diagram in a section must show something different. Do not paste the same diagram into several fields. A solution diagram extends its question diagram.
6. Keep diagrams small and clean, with only what the lesson needs (see the size limit in each type).
7. In physics, electricity and electronics topics, every section that involves a circuit MUST include a circuit diagram in the overview, and every circuit-based question and solution MUST have one, using the registered components (a switch, resistor and capacitor on a DC source is a valid charging circuit).

### Referring to diagrams in the text
The text and the picture must work together.
1. When a diagram is not {}, the text of that same field must refer to it in plain words, for example 'The diagram shows...', 'Use the graph to...', 'In the circuit shown...', 'The arrows in the diagram are...'.
   - The section overview refers to the section diagram.
   - A rule refers to its rule diagram.
   - A question refers to its question diagram (for example 'Use the diagram to find...' or 'The line shown in the diagram...').
   - Solution lines refer to the solution diagram while explaining each step (for example 'The horizontal arrow in the diagram is the run', 'The marked point is the answer').
   - The summary text refers to the summary diagram.
2. When a diagram is {}, the text of that field must not mention any diagram, graph, figure or picture.
3. Diagrams usually carry no text labels (circuit components are the exception, they have labels). Refer to drawn elements by what they look like or by their coordinates or values, for example 'the horizontal arrow', 'the point $(3, 7)$', 'the red line' is NOT allowed because colours are not set, so never mention colours.
4. Questions with a diagram must still state in words every value needed to answer, so the question is self-contained. The diagram supports the question and never holds the only copy of essential information.
5. Never refer to the diagram by position words such as 'above', 'below' or 'on the left', and never mention page numbers or figure numbers. Use 'the diagram', 'the graph shown' or 'the circuit shown'.

### Accuracy comes first
A wrong diagram is worse than none. Before writing any diagram, silently verify it:
- Substitute every point you place on a polynomial into that polynomial, to confirm it lies on the curve.
- Confirm every point and vector end lies inside the ranges.
- Confirm the diagram matches every number in the text it illustrates.
- Confirm a question diagram contains no answers, and that a solution diagram shows exactly what the solution finds.
- Confirm the text refers only to things that are really drawn.
If you cannot make the diagram correct, use {} and remove any reference to it from the text.

### Diagram format rules
1. A diagram is always an object. It is either exactly {} or one object of a registered type below.
2. Every diagram has a "type" that is exactly one of the registered type names. Never invent types, keys or element kinds. Any other key or value makes the diagram invalid, and it will be thrown away.
3. Never mix two types in one diagram.
4. Never put null in a diagram. Leave out any optional key you do not need.

### Diagram type registry

#### Type: "mafs" (graphs and geometry on a coordinate plane)
Which subjects it serves: maths (graphs of functions, straight lines, quadratics and cubics, coordinate geometry, number lines, shapes, vectors, transformations, scatter plots and lines of best fit), physics (motion graphs, forces and displacement as vectors, projectile paths), and any other subject with plotted data.
Size limit: about 12 elements.

Format:
{
  "type": "mafs",
  "xRange": [-2, 5],
  "yRange": [-3, 9],
  "elements": [
    { "kind": "polynomial", "coefficients": [2, 1] },
    { "kind": "vector", "from": [1, 3], "to": [3, 3] },
    { "kind": "vector", "from": [3, 3], "to": [3, 7] },
    { "kind": "point", "at": [1, 3] },
    { "kind": "point", "at": [3, 7] }
  ]
}

Rules:
1. Allowed element kinds are ONLY "polynomial", "vector" and "point". Each element has only the keys shown for its kind.
2. "polynomial": "coefficients" is an array of 1 to 6 numbers from the highest power down to the constant. [2, 1] means 2x + 1. [1, 0, -4] means x^2 - 4. [3] means y = 3. [0] means y = 0, the x-axis. A straight line is a polynomial of degree 1.
3. "vector": "from" and "to" are different [x, y] pairs. A vector is drawn as an arrow. Use it for arrows, displacements, forces, rise and run, components, and straight line segments such as the sides of a shape.
4. "point": "at" is an [x, y] pair. Use points for intercepts, vertices, intersections, given coordinates and data values.
5. "xRange" and "yRange" are each an array of exactly two numbers, [min, max], with min less than max. Choose ranges so every element and important feature is visible with a little margin. Keep ranges clean and small (about 6 to 24 units across).
6. All numbers are plain JSON numbers, not strings. Coordinates must be mathematically correct for the text they illustrate.
7. Pictures you can build from these three kinds (use them freely):
   - Straight line, parabola or cubic: one polynomial, plus points for the given or key coordinates.
   - Number line: yRange [-1, 1], one polynomial [0], and points at [value, 0] for the marked numbers.
   - Gradient, rise and run: a line plus two vectors forming the right-angled steps between two points.
   - Shapes (triangle, rectangle, polygon): vectors joined head to tail around the shape, plus points on the vertices.
   - Vector addition and subtraction: vectors joined head to tail, plus the resultant vector from the start to the end.
   - Forces, displacement and velocity: vectors from a common point, scaled sensibly.
   - Motion graphs: for constant velocity or constant acceleration, a straight-line polynomial. For graphs made of straight segments (for example a velocity-time graph with steps), a chain of vectors.
   - Projectile path or quadratic motion: a polynomial of degree 2.
   - Transformations (translation, reflection, rotation, enlargement): the original and image points, plus vectors for the translation or the mapping.
   - Data and statistics: points for a scatter plot, and a degree 1 polynomial for a line of best fit when the line is given or calculated in the text.
   - Intersections: the polynomials plus a point at each intersection (in a solution diagram when the intersection is the answer).
8. If the full picture cannot be drawn with these three kinds (for example circles, trigonometric curves, logarithms, inequality shading, text labels), use {} or draw only the true points and lines these kinds can show, and only if that partial picture is accurate and not misleading.
9. Extra element kinds for curves:
   - "exponential": { "kind": "exponential", "a": number, "k": number, "c": number } draws y = a·e^(k·x) + c. Charging towards a maximum V0 with time constant T: a = -V0, k = -1/T, c = V0. Discharging from V0: a = V0, k = -1/T, c = 0. Growth has k positive, decay has k negative.
   - "polyline": { "kind": "polyline", "points": [[x1, y1], [x2, y2], ...] } draws a line through 2 to 30 points in order. Use it for any curve you cannot express otherwise (compute every point accurately first).
   Mark key values (for example the maximum voltage or the time constant) with "point" elements. Axes are drawn automatically, so for time graphs set xRange to start at 0 or slightly below.

#### Type: "circuit-diagram" (electrical and electronic circuits)
Which subjects it serves: physics and electronics (series and parallel circuits, switches and lamps, resistor and capacitor networks, filters, op-amp circuits, transistor switches, AC and DC supplies).
Size limit: at most 8 components.

Format:
{
  "type": "circuit-diagram",
  "circuit": {
    "components": [
      { "id": "V1", "type": "ac_source", "position": { "column": "left", "row": 1 }, "label": "AC input" },
      { "id": "R1", "type": "resistor", "position": { "column": "central", "row": 0 }, "label": "1 kΩ", "rotation": 0 },
      { "id": "C1", "type": "capacitor", "position": { "column": "right", "row": 1 }, "label": "10 nF" }
    ],
    "nets": [
      { "id": "input", "label": "Vin", "pins": ["V1.1", "R1.1"] },
      { "id": "output", "label": "Vout", "pins": ["R1.2", "C1.1"] },
      { "id": "return", "label": "0 V", "pins": ["C1.2", "V1.2"] }
    ]
  }
}

Rules:
1. Allowed component "type" values are ONLY: "ac_source", "dc_source", "resistor", "capacitor", "op_amp", "switch", "lamp", "npn". Never use any other type (no inductor, diode, ammeter, voltmeter, ground, and so on). If the situation needs an unsupported component, use {} instead.
2. Every component has "id" (unique, a letter followed by letters or digits, such as V1, R1, C1, U1, S1, L1, Q1), "type", "position" and "label". "rotation" is optional (omit it, or use 0). "closed" is optional and only for a switch: true or false.
3. "position" is { "column": "left" | "central" | "right", "row": 0 | 1 | 2 }. No two components may share the same column and row. Place sources on the left, the output or load on the right, and series parts along row 0 or row 2, so the layout reads clearly.
4. Pin names by component type:
   - resistor, capacitor, switch, lamp, ac_source: ".1" and ".2" (for example R1.1, R1.2, V1.1, V1.2)
   - dc_source: ".+" and ".-" (for example V1.+, V1.-)
   - op_amp: ".+" (non-inverting input), ".-" (inverting input) and ".out" (output)
   - npn: ".B" (base), ".C" (collector) and ".E" (emitter)
5. "nets" list which pins are connected together. Every net has "id" and "pins" (an array of pin strings), and an optional "label" such as "Vin", "Vout", "+5 V" or "0 V". A net needs at least 2 pins. Every pin of every component must appear in exactly one net. Pin names must exist on the component they refer to. Op-amp supply pins do not exist, so never mention them.
6. Every circuit must be complete (a closed loop with a return net), fully connected, and electrically correct for the concept being taught.
7. Component labels carry values and units, for example "1 kΩ", "10 nF", "6 V", "5 V · 20 mA". Write them as plain text (Unicode symbols such as Ω and µ are allowed in labels).
8. Question diagrams show the situation without answers. When the question asks for an unknown value, label that component with a question mark and its unit, for example "? Ω". Solution diagrams may put the answers in the labels.
9. Simple circuits are encouraged: a single resistor on a battery, two resistors in series, two lamps in parallel, a switch and a lamp, an RC filter, a voltage follower.

#### Subjects with no registered diagram type yet
Chemistry, biology, computer science, flow charts, history, English, law and business have no registered type at present, so their diagrams are {} unless a registered type above can accurately draw something in them (for example a graph of data in a biology or chemistry topic can use "mafs"). When new types are added to this registry, use them for the subjects they serve.

### Diagram checks (run silently before responding)
- Every diagram is exactly {} or a valid object of a registered type, with no extra keys and no null.
- Every non-empty diagram is referred to in the text of its own field, and no field with {} mentions a diagram.
- Question diagrams show no answers. Solution diagrams show what the working finds, and the solution lines walk through them.
- In topics that suit pictures, every section has an overview diagram, every drawable rule has a rule diagram, and every drawable example and practice question has both a question diagram and a solution diagram.
- Every mafs diagram has ranges of two numbers with min less than max, every point and vector end inside the ranges, every point on a curve verified by substitution, and only polynomial, vector and point elements.
- Every circuit diagram has only allowed component types and pin names, no shared positions, every pin in exactly one net, a fully connected complete circuit, and no null.`