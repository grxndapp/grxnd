'use client'
import { useRouter } from "next/navigation";
import { useModal } from "@/components/Modal/ModalContext";
import { useEffect, useState } from "react";
import { NoteSectionCardStyles } from "@/styles-extra/styles";
import { ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Spacing from "../Spacing/Spacing";
import Card from "../Card/Card";
import RenderMarkdown from "../RenderMarkdown/RenderMarkdown";
import StudyDiagram from "../StudyDiagram/StudyDiagram";
import ProgressBar from "../ProgressBar/ProgressBar";

const demoNote = {
   title: "Operational Amplifiers",
   note: [
   {
      "title": "Resistance, Reactance and Impedance",
      "overview": "This section separates three ideas that all describe opposition to current in AC circuits: resistance, reactance and impedance. It then gives the impedance of a resistor, inductor and capacitor, which later sections build on.",
      "diagram": {},
      "key_concepts": [
         "**Resistance ($R$)**: opposition to current that turns electrical energy into heat. It exists in both AC and DC circuits and is measured in ohms ($\\Omega$). Examples are a resistor or heater wire.",
         "**Reactance ($X$)**: opposition to AC caused by energy storage in inductors or capacitors. It only affects changing current or voltage (mainly AC) and is measured in ohms ($\\Omega$).",
         "**Inductive and capacitive reactance**: with inductive reactance the current lags the voltage. With capacitive reactance the current leads the voltage.",
         "**Impedance ($Z$)**: the total opposition to AC. It combines resistance and reactance and is measured in ohms ($\\Omega$). It is the general term for anything that impedes current.",
         "**Memory line**: resistance wastes energy as heat, reactance stores and releases energy, and impedance is the overall AC opposition."
      ],
      "rules": [
         {
               "title": "General impedance",
               "rule": "Impedance is a complex number: a real part (resistance) plus an imaginary part (reactance).\n\n$$Z = R + jX$$\n\n$$|Z| = \\sqrt{R^{2} + X^{2}}$$\n\n- $Z$: impedance ($\\Omega$)\n- $R$: resistance, the real part ($\\Omega$)\n- $X$: reactance, the imaginary part ($\\Omega$)\n\nUse it whenever a circuit contains both resistance and reactance. The magnitude formula gives the size of the total opposition.",
               "diagram": {}
         },
         {
               "title": "Impedance of each component",
               "rule": "Each basic component has its own impedance.\n\n$$Z_R = R$$\n\n$$Z_L = j\\omega L$$\n\n$$Z_C = \\frac{-j}{\\omega C}$$\n\n- $R$: resistance ($\\Omega$). It is purely real.\n- $L$: inductance. The inductor impedance is purely imaginary.\n- $C$: capacitance. The capacitor impedance is purely imaginary.\n- $\\omega$: angular frequency ($\\mathrm{rad\\,s^{-1}}$)\n\nUse these when analysing an AC circuit containing a resistor, inductor and capacitor.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "A component has resistance $R = 3\\,\\Omega$ and reactance $X = 4\\,\\Omega$. Write its impedance and find the magnitude $|Z|$.",
               "solution": {
                  "diagram": {},
                  "solution": "Impedance is resistance plus j times reactance, so write the general form.\n$$Z = R + jX = 3 + j4\\,\\Omega$$\nThe magnitude uses the square root of the sum of squares, because R and X are the two parts of a complex number.\n$$|Z| = \\sqrt{3^{2} + 4^{2}} = \\sqrt{25}$$\nThe impedance is $Z = 3 + j4\\,\\Omega$ with magnitude $|Z| = 5\\,\\Omega$."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "State which of resistance, reactance and impedance converts electrical energy to heat, and which stores and releases energy.",
               "solution": {
                  "diagram": {},
                  "solution": "Resistance turns electrical energy into heat.\nReactance (from inductors and capacitors) stores and releases energy.\nImpedance is the total of both, so it is the overall AC opposition."
               },
               "diagram": {}
         },
         {
               "question": "Find $|Z|$ for a component with $R = 6\\,\\Omega$ and $X = 8\\,\\Omega$.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the magnitude formula.\n$$|Z| = \\sqrt{6^{2} + 8^{2}} = \\sqrt{100}$$\nThe magnitude is $|Z| = 10\\,\\Omega$."
               },
               "diagram": {}
         },
         {
               "question": "Which of $Z_R$, $Z_L$ and $Z_C$ is purely real, and which are purely imaginary? Write each expression.",
               "solution": {
                  "diagram": {},
                  "solution": "The resistor impedance has no j, so it is real.\n$$Z_R = R$$\nThe inductor and capacitor impedances contain j, so they are imaginary.\n$$Z_L = j\\omega L$$\n$$Z_C = \\frac{-j}{\\omega C}$$\nSo $Z_R$ is real, and $Z_L$ and $Z_C$ are imaginary."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "Resistance dissipates power, reactance stores energy, and impedance combines both as $Z = R + jX$. The component impedances are $R$, $j\\omega L$ and $\\frac{-j}{\\omega C}$."
      },
      "shortMessage": "Now that you can describe opposition to AC, let's start on amplifiers and what amplification means."
   },
   {
      "title": "Signal Amplification and the Amplifier Model",
      "overview": "This section explains what amplifying a signal means, and shows a simple model of an amplifier built from passive components and a dependent voltage source. It explains why real amplifiers are treated as fixed-gain parts.",
      "diagram": {},
      "key_concepts": [
         "**Signal amplification**: the output signal has the same shape as the input but a larger amplitude. In the example the input $V_{in}$ is a small sine wave and the output $V_0$ is a larger sine wave with the same shape.",
         "**Simple amplifier model**: the input is modelled by a single resistor $R_{in}$. The output is modelled by a dependent voltage source giving $k \\times V_{in}$ in series with an output resistance $R_O$.",
         "**Power supply**: it is often left out of diagrams for clarity, but it is always necessary because the input signal controls the flow of power.",
         "**Gain of a system**: to calculate it, the circuit must be redrawn to show both the signal source being amplified and the load.",
         "**Fixed gain parts**: because op-amps are mass produced they have a fixed amplification $A$. We then change only a small number of components at the input and output ports to control the amplification."
      ],
      "rules": [
         {
               "title": "Amplifier model output",
               "rule": "In the model, the output voltage source produces a voltage proportional to the input voltage.\n\n$$V_{dep} = k \\times V_{in}$$\n\n- $V_{in}$: voltage across the input resistor $R_{in}$\n- $k$: the gain constant of the model\n- $R_O$: the associated output resistance\n\nUse this model to picture how an amplifier turns a small input into a larger output.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "In the amplifier model, $k = 4$ and $V_{in} = 1\\,\\mathrm{V}$. What voltage does the dependent source produce?",
               "solution": {
                  "diagram": {},
                  "solution": "The dependent source gives k times the input voltage.\n$$V_{dep} = 4 \\times 1\\,\\mathrm{V}$$\nThe source produces $4\\,\\mathrm{V}$, so the output is larger than the input."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "In the amplifier model, which component represents the input and which represents the output?",
               "solution": {
                  "diagram": {},
                  "solution": "The input is modelled by a single resistor, $R_{in}$.\nThe output is modelled by a dependent voltage source $k V_{in}$ with an output resistance $R_O$."
               },
               "diagram": {}
         },
         {
               "question": "Why is the power supply always needed even when it is not drawn?",
               "solution": {
                  "diagram": {},
                  "solution": "The basis of amplifier operation is that the input signal controls the flow of power.\nThe power must come from a supply, so the supply is needed even when left out for clarity."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "Amplification makes a larger copy of a signal. An amplifier can be modelled with an input resistor and a dependent source $kV_{in}$ with output resistance. Mass-produced op-amps have fixed gain $A$, so only a few external components are changed."
      },
      "shortMessage": "Next you will meet the op-amp symbol and its terminals."
   },
   {
      "title": "The Ideal Op-Amp and its Properties",
      "overview": "This section introduces the simple op-amp symbol, its terminals, the two golden rules and the three ideal properties. These are the assumptions used to analyse every op-amp circuit later.",
      "diagram": {},
      "key_concepts": [
         "**Ideal op-amp**: a simplified depiction of an integrated circuit operational amplifier. It has an inverting terminal (-), a non-inverting terminal (+) and an output.",
         "**Power connection**: the symbol does not show that the component is powered. It is connected to a voltage source and to ground, usually left out for simplicity.",
         "**Infinite input impedance**: the ideal op-amp is assumed to have infinite input impedance. In reality it is large, above $1\\,\\mathrm{M\\Omega}$.",
         "**Zero output impedance**: the second ideal property.",
         "**Potential for infinite amplification**: the third ideal property."
      ],
      "rules": [
         {
               "title": "The two golden rules",
               "rule": "For an ideal op-amp:\n1. $V_{-}$ always equals $V_{+}$ when there is negative feedback.\n2. The inputs draw no current.\n\n$$V_{-} = V_{+}$$\n\n$$I_{1} = I_{2} = 0$$\n\n- $V_{+}$, $V_{-}$: voltages at the non-inverting and inverting terminals\n- $I_{1}$, $I_{2}$: currents into the two inputs\n\nUse both rules to analyse op-amp circuits. Rule 1 only holds with negative feedback, which is explained in a later section.",
               "diagram": {}
         },
         {
               "title": "Basic op-amp relationship",
               "rule": "The output is the gain times the difference between the two inputs.\n\n$$V_{out} = A(V_{+} - V_{-})$$\n\n$$V_{in} = V_{+} - V_{-}$$\n\n- $V_{out}$: output voltage\n- $A$: gain, typically of order $10^{6}$ (in practice $10^{5}$ to $10^{6}$)\n- $V_{in}$: input voltage difference\n\nUse it to find the output when both inputs are known.",
               "diagram": {}
         },
         {
               "title": "Grounding one input",
               "rule": "How voltage is applied changes how the op-amp functions.\n\nOption 1: if $V_{+} = 0$ then $V_o = A(0 - V_{-}) = -AV_{-}$, so the signal is inverted.\n\nOption 2: if $V_{-} = 0$ then $V_o = A(V_{+} - 0) = AV_{+}$, so the signal is not inverted.\n\n$$V_o = -AV_{-}$$\n\n$$V_o = AV_{+}$$\n\nUse these to see why the terminals are called inverting and non-inverting.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "An op-amp has $A = 10^{6}$, with $V_{+} = 0\\,\\mathrm{V}$ and $V_{-} = 10\\,\\mathrm{mV}$. Find the output the equation predicts.",
               "solution": {
                  "diagram": {},
                  "solution": "First find the input difference.\n$$V_{in} = 0 - 10\\,\\mathrm{mV} = -10\\,\\mathrm{mV}$$\nMultiply by the gain.\n$$V_o = 10^{6} \\times (-10\\,\\mathrm{mV}) = -10\\,\\mathrm{kV}$$\nThe equation predicts $-10\\,\\mathrm{kV}$, which is not possible in practice. The next section explains why."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "List the three properties of an ideal op-amp.",
               "solution": {
                  "diagram": {},
                  "solution": "Infinite input impedance.\nZero output impedance.\nPotential for infinite amplification."
               },
               "diagram": {}
         },
         {
               "question": "If $V_{-} = 0$ and $V_{+} = 2\\,\\mu\\mathrm{V}$ with $A = 10^{5}$, find $V_{out}$ from the basic equation.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the non-inverting case.\n$$V_{out} = A(V_{+} - 0)$$\n$$V_{out} = 10^{5} \\times 2\\,\\mu\\mathrm{V}$$\nThe result is $V_{out} = 0.2\\,\\mathrm{V}$."
               },
               "diagram": {}
         },
         {
               "question": "Write the two golden rules in words.",
               "solution": {
                  "diagram": {},
                  "solution": "With negative feedback, the voltages at the two input terminals are equal.\nThe inputs draw no current."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "The ideal op-amp has inverting and non-inverting inputs and one output. Its relationship is $V_{out} = A(V_{+} - V_{-})$. The golden rules are $V_{+} = V_{-}$ with negative feedback and zero input current. The ideal properties are infinite input impedance, zero output impedance and potential infinite gain."
      },
      "shortMessage": "Next you will see what happens when the huge gain is used without feedback."
   },
   {
      "title": "Saturation with High Gain",
      "overview": "This section shows that with a gain around $10^{6}$ even tiny input differences push the output to its supply limits. This is why feedback is needed.",
      "diagram": {},
      "key_concepts": [
         "**Saturation**: the output cannot exceed the supply voltages. In the example the supplies are $+15\\,\\mathrm{V}$ and $-15\\,\\mathrm{V}$, so the output sticks at those limits.",
         "**Saturation threshold**: with $A = 10^{6}$ and a $15\\,\\mathrm{V}$ limit, any input difference over $15\\,\\mu\\mathrm{V}$ saturates the output.",
         "**Distortion**: even tiny signals saturate the output, so the signal is hugely distorted. A sine input of about $\\pm100\\,\\mu\\mathrm{V}$ becomes a square-like wave between $-15\\,\\mathrm{V}$ and $+15\\,\\mathrm{V}$."
      ],
      "rules": [
         {
               "title": "Input needed to reach saturation",
               "rule": "Divide the supply voltage by the gain to find the input difference that just reaches the limit.\n\n$$V_{in} = \\frac{V_{supply}}{A}$$\n\n- $V_{supply}$: the output limit (V)\n- $A$: open-loop gain\n\nUse it to see how small an input is enough to saturate the op-amp.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "An op-amp has $A = 10^{6}$ and supply rails of $\\pm15\\,\\mathrm{V}$. What input difference just saturates the output?",
               "solution": {
                  "diagram": {},
                  "solution": "The output limit is the supply voltage, so divide it by the gain.\n$$V_{in} = \\frac{15\\,\\mathrm{V}}{10^{6}}$$\nThe result is $15\\,\\mu\\mathrm{V}$. Anything over $15\\,\\mu\\mathrm{V}$ saturates the output."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "With $A = 10^{6}$ and $\\pm15\\,\\mathrm{V}$ rails, an input of $-10\\,\\mathrm{mV}$ is applied. Is the output $-10\\,\\mathrm{kV}$?",
               "solution": {
                  "diagram": {},
                  "solution": "The equation predicts $-10\\,\\mathrm{kV}$.\nThe output cannot go beyond the supply, so it saturates.\nThe output sits at $-15\\,\\mathrm{V}$, not $-10\\,\\mathrm{kV}$."
               },
               "diagram": {}
         },
         {
               "question": "An op-amp has $A = 10^{5}$ and rails of $\\pm15\\,\\mathrm{V}$. Find the input difference that just saturates it.",
               "solution": {
                  "diagram": {},
                  "solution": "Divide the rail by the gain.\n$$V_{in} = \\frac{15}{10^{5}}\\,\\mathrm{V}$$\nThe result is $150\\,\\mu\\mathrm{V}$."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "With very high gain, tiny input differences saturate the output at the supply limits, causing huge distortion. Without feedback an op-amp is not useful as a linear amplifier."
      },
      "shortMessage": "Next you will see how negative feedback tames this gain."
   },
   {
      "title": "Negative Feedback and the Voltage Follower",
      "overview": "This section uses a voltage follower to show how negative feedback forces the two inputs to match. This explains the first golden rule.",
      "diagram": {
         "type": "circuit-diagram",
         "circuit": {
               "components": [
                  {
                     "id": "V1",
                     "type": "dc_source",
                     "position": {
                           "column": "left",
                           "row": 1
                     },
                     "label": "Vs = 1 V"
                  },
                  {
                     "id": "U1",
                     "type": "op_amp",
                     "position": {
                           "column": "central",
                           "row": 1
                     },
                     "label": "Op-amp"
                  }
               ],
               "nets": [
                  {
                     "id": "in",
                     "label": "Vs",
                     "pins": [
                           "V1.+",
                           "U1.+"
                     ]
                  },
                  {
                     "id": "out",
                     "label": "Vo",
                     "pins": [
                           "U1.out",
                           "U1.-"
                     ]
                  },
                  {
                     "id": "gnd",
                     "label": "0 V",
                     "pins": [
                           "V1.-"
                     ]
                  }
               ]
         }
      },
      "key_concepts": [
         "**Negative feedback**: the output is connected back to the inverting input. If the output goes too far, the subtraction changes its sign and pulls it back to a stable value.",
         "**Voltage follower (voltage buffer)**: the output is wired directly to the inverting input and the source drives the non-inverting input. The output follows the source voltage.",
         "**Self-correcting output**: if the output rises above the source, $V_{in}$ becomes negative and the output reduces. If it is too low, $V_{in}$ is positive and the output rises.",
         "**Why it works**: it relies on high gain. It only works for negative feedback."
      ],
      "rules": [
         {
               "title": "Voltage follower result",
               "rule": "With the output tied to $V_{-}$, the input difference is $V_{+} - V_{o}$. Substituting into $V_o = AV_{in}$ and solving gives the output.\n\n$$V_o = A(V_{+} - V_o)$$\n\n$$V_o(1 + A) = AV_{+}$$\n\n$$V_o = \\frac{AV_{+}}{1 + A}$$\n\nWhen $A$ is very large, $V_o = V_{+} = V_{-}$.\n\n- $V_o$: output voltage\n- $V_{+}$: voltage at the non-inverting input\n- $A$: gain\n\nUse it to show that the inputs are forced equal with negative feedback.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "A voltage follower has $V_s = 1\\,\\mathrm{V}$ on the non-inverting input and gain $A = 10^{6}$. Find $V_o$.",
               "solution": {
                  "diagram": {},
                  "solution": "Start from the follower result.\n$$V_o = \\frac{AV_{+}}{1 + A}$$\nSubstitute the values.\n$$V_o = \\frac{10^{6} \\times 1}{1 + 10^{6}}$$\nThis is almost exactly 1, since $A$ is very large.\n$$V_o \\approx 1\\,\\mathrm{V}$$\nSo $V_o = V_{+} = V_{-} = 1\\,\\mathrm{V}$."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "In a voltage follower with $V_s = 1\\,\\mathrm{V}$, imagine $V_{-}$ starts near $0\\,\\mathrm{V}$. What happens to $V_o$, and what happens once $V_o$ exceeds $1\\,\\mathrm{V}$?",
               "solution": {
                  "diagram": {},
                  "solution": "Initially $V_{in} = 1 - 0 = 1\\,\\mathrm{V}$, so the output starts heading towards a very large number.\nOnce $V_o$ is bigger than $1\\,\\mathrm{V}$, $V_{in} = V_{+} - V_o$ becomes negative.\nThen the output starts reducing, and this continues until the inputs match at $1\\,\\mathrm{V}$."
               },
               "diagram": {}
         },
         {
               "question": "State what each step does when solving $V_o = A(V_{+} - V_o)$ for $V_o$.",
               "solution": {
                  "diagram": {},
                  "solution": "Multiply through by $A$ to get $V_o = AV_{+} - AV_o$.\nGather $V_o$ terms on the left to get $V_o + AV_o = AV_{+}$.\nFactor out $V_o$ to get $V_o(1 + A) = AV_{+}$.\nSolve for $V_o = \\frac{AV_{+}}{1 + A}$."
               },
               "diagram": {}
         },
         {
               "question": "Why is the golden rule $V_{+} = V_{-}$ stated only with negative feedback?",
               "solution": {
                  "diagram": {},
                  "solution": "Negative feedback is the only situation where the output going too far leads to a sign change (a subtraction).\nThis eventually leads to a stable system with the inputs equal.\nSo the rule only holds with negative feedback."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "In a voltage follower, negative feedback forces $V_{-}$ to match $V_{+}$ because the gain is high. The result $V_o = \\frac{AV_{+}}{1+A}$ tends to $V_{+}$ for large $A$."
      },
      "shortMessage": "Next you will add resistors in the feedback loop to set a chosen gain."
   },
   {
      "title": "Setting Gain with Feedback Resistors",
      "overview": "This section adds resistors to the feedback loop so that the gain is set by external components. It derives the gain formula using node analysis.",
      "diagram": {
         "type": "circuit-diagram",
         "circuit": {
               "components": [
                  {
                     "id": "V1",
                     "type": "dc_source",
                     "position": {
                           "column": "left",
                           "row": 1
                     },
                     "label": "Vs"
                  },
                  {
                     "id": "R1",
                     "type": "resistor",
                     "position": {
                           "column": "left",
                           "row": 0
                     },
                     "label": "R1",
                     "rotation": 0
                  },
                  {
                     "id": "R2",
                     "type": "resistor",
                     "position": {
                           "column": "central",
                           "row": 0
                     },
                     "label": "R2",
                     "rotation": 0
                  },
                  {
                     "id": "U1",
                     "type": "op_amp",
                     "position": {
                           "column": "central",
                           "row": 1
                     },
                     "label": "Op-amp"
                  }
               ],
               "nets": [
                  {
                     "id": "n1",
                     "label": "V-",
                     "pins": [
                           "R1.2",
                           "R2.1",
                           "U1.-"
                     ]
                  },
                  {
                     "id": "out",
                     "label": "Vo",
                     "pins": [
                           "R2.2",
                           "U1.out"
                     ]
                  },
                  {
                     "id": "in",
                     "label": "Vs",
                     "pins": [
                           "V1.+",
                           "U1.+"
                     ]
                  },
                  {
                     "id": "gnd",
                     "label": "0 V",
                     "pins": [
                           "V1.-",
                           "R1.1"
                     ]
                  }
               ]
         }
      },
      "key_concepts": [
         "**Voltage divider in feedback**: R1 and R2 divide the output so only a fraction reaches the inverting input. The output must be larger so that this fraction equals $V_{+}$.",
         "**External gain control**: the gain is set by an external component, not by the op-amp.",
         "**Nodal analysis**: apply current balance at the inverting node. The inputs draw no current, so the current through R1 equals the current through R2.",
         "**Same logic as before**: the output responds extremely quickly until $V_{+}$ and $V_{-}$ match."
      ],
      "rules": [
         {
               "title": "Non-inverting gain",
               "rule": "Because $V_{-} = V_{+} = V_s$ and no current enters the input, the same current flows through R1 and R2. Setting the two currents equal gives:\n\n$$\\frac{0 - V_s}{R_1} = \\frac{V_s - V_O}{R_2}$$\n\nRearranging gives the gain of the non-inverting op-amp.\n\n$$\\frac{V_O}{V_S} = 1 + \\frac{R_2}{R_1}$$\n\n- $V_O$: output voltage\n- $V_S$: source voltage on the non-inverting input\n- $R_1$: resistor from the inverting input to 0 V\n- $R_2$ (also called $R_f$): feedback resistor from output to inverting input\n\nUse it to choose resistor values for a wanted gain.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "A non-inverting op-amp has $R_1 = 1\\,\\mathrm{k\\Omega}$ and $R_2 = 9\\,\\mathrm{k\\Omega}$. Find $V_O / V_S$.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the non-inverting gain formula.\n$$\\frac{V_O}{V_S} = 1 + \\frac{R_2}{R_1}$$\nSubstitute the values.\n$$\\frac{V_O}{V_S} = 1 + \\frac{9}{1}$$\nThe gain is $10$."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "A non-inverting op-amp has $R_1 = 2\\,\\mathrm{k\\Omega}$ and $R_2 = 6\\,\\mathrm{k\\Omega}$. Find the gain.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the gain formula.\n$$\\frac{V_O}{V_S} = 1 + \\frac{6}{2}$$\nThe gain is $4$."
               },
               "diagram": {}
         },
         {
               "question": "If $R_2 = 0$ (a wire), what is the gain and what circuit does this resemble?",
               "solution": {
                  "diagram": {},
                  "solution": "Substitute $R_2 = 0$.\n$$\\frac{V_O}{V_S} = 1 + 0 = 1$$\nThe gain is 1, so the output equals the input. This matches the voltage follower."
               },
               "diagram": {}
         },
         {
               "question": "Explain why the output must be larger than $V_{+}$ in the feedback resistor circuit.",
               "solution": {
                  "diagram": {},
                  "solution": "The feedback loop contains a voltage divider.\nOnly a fraction of $V_o$ reaches the inverting input.\nFor that fraction to equal $V_{+}$, $V_o$ must be larger than $V_{+}$."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "Resistors in the feedback loop form a voltage divider, so the output must be larger than the input. The gain of the non-inverting op-amp is $1 + \\frac{R_2}{R_1}$, set by external components."
      },
      "shortMessage": "Next you will design an amplifier for a chosen gain in decibels."
   },
   {
      "title": "Designing an Amplifier for a Gain in dB",
      "overview": "This section shows how to turn a decibel gain into a voltage ratio and then pick a feedback resistor value.",
      "diagram": {},
      "key_concepts": [
         "**Decibel gain**: gain in dB is $20\\log_{10}$ of the voltage ratio.",
         "**Design steps**: first find the voltage ratio from the dB value, then find $R_2$ for a chosen $R_1$.",
         "**Magnitude**: the gain used is the magnitude of the ratio."
      ],
      "rules": [
         {
               "title": "Design a non-inverting amplifier",
               "rule": "Convert the dB gain to a voltage ratio, then equate it to the gain formula and solve for $R_2$.\n\n$$20\\log_{10}\\left(\\frac{V_{out}}{V_{in}}\\right) = \\text{gain in dB}$$\n\n$$\\left|\\frac{V_{out}}{V_{in}}\\right| = 1 + \\frac{R_2}{R_1}$$\n\n- $R_1$: chosen value\n- $R_2$: value to find\n\nUse it whenever a gain in dB is specified.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "Design an ideal non-inverting op-amp circuit with $10\\,\\mathrm{dB}$ gain, taking $R_1 = 100\\,\\Omega$.",
               "solution": {
                  "diagram": {},
                  "solution": "First convert dB to a voltage ratio.\n$$20\\log_{10}\\left(\\frac{V_{out}}{V_{in}}\\right) = 10$$\n$$\\left|\\frac{V_{out}}{V_{in}}\\right| = 10^{0.5} = 3.16$$\nNext set this equal to the gain formula.\n$$1 + \\frac{R_2}{R_1} = 3.16$$\nRearrange for $R_2$.\n$$R_2 = 2.16 \\times R_1 = 2.16 \\times 100$$\nSo $R_2 = 216\\,\\Omega$."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "Find the voltage ratio for a gain of $20\\,\\mathrm{dB}$.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the dB formula.\n$$20\\log_{10}(\\text{ratio}) = 20$$\n$$\\log_{10}(\\text{ratio}) = 1$$\nThe ratio is $10$."
               },
               "diagram": {}
         },
         {
               "question": "Using $R_1 = 100\\,\\Omega$, find $R_2$ for a gain ratio of $11$.",
               "solution": {
                  "diagram": {},
                  "solution": "Set the ratio equal to the gain formula.\n$$1 + \\frac{R_2}{100} = 11$$\n$$\\frac{R_2}{100} = 10$$\nSo $R_2 = 1000\\,\\Omega$."
               },
               "diagram": {}
         },
         {
               "question": "Check that $R_1 = 100\\,\\Omega$ and $R_2 = 216\\,\\Omega$ give about $10\\,\\mathrm{dB}$.",
               "solution": {
                  "diagram": {},
                  "solution": "Find the ratio.\n$$1 + \\frac{216}{100} = 3.16$$\nConvert to dB.\n$$20\\log_{10}(3.16) \\approx 10\\,\\mathrm{dB}$$\nThe gain is about $10\\,\\mathrm{dB}$."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "Convert the dB gain to a ratio with $10^{\\text{dB}/20}$, then solve $1 + \\frac{R_2}{R_1}$ for $R_2$. For $10\\,\\mathrm{dB}$ and $R_1 = 100\\,\\Omega$, $R_2 = 216\\,\\Omega$."
      },
      "shortMessage": "Next you will design a high pass filter and add it to the amplifier."
   },
   {
      "title": "High Pass Filter Design and Adding Gain",
      "overview": "This section designs a high pass filter that blocks signals below $200\\,\\mathrm{Hz}$ with more than $20\\,\\mathrm{dB}$ attenuation, then combines it with the amplifier.",
      "diagram": {
         "type": "circuit-diagram",
         "circuit": {
               "components": [
                  {
                     "id": "V1",
                     "type": "ac_source",
                     "position": {
                           "column": "left",
                           "row": 1
                     },
                     "label": "Vin"
                  },
                  {
                     "id": "C1",
                     "type": "capacitor",
                     "position": {
                           "column": "central",
                           "row": 0
                     },
                     "label": "C"
                  },
                  {
                     "id": "R1",
                     "type": "resistor",
                     "position": {
                           "column": "right",
                           "row": 1
                     },
                     "label": "R",
                     "rotation": 0
                  }
               ],
               "nets": [
                  {
                     "id": "in",
                     "label": "Vin",
                     "pins": [
                           "V1.1",
                           "C1.1"
                     ]
                  },
                  {
                     "id": "out",
                     "label": "Vo",
                     "pins": [
                           "C1.2",
                           "R1.1"
                     ]
                  },
                  {
                     "id": "gnd",
                     "label": "0 V",
                     "pins": [
                           "R1.2",
                           "V1.2"
                     ]
                  }
               ]
         }
      },
      "key_concepts": [
         "**Filter choice**: blocking low-frequency signals needs a high pass filter, a capacitor in series with a resistor to ground, with the output across the resistor.",
         "**Attenuation**: a negative dB value. Here $-20\\,\\mathrm{dB}$ gives a ratio of $0.1$.",
         "**Impedance ratio**: the attenuation comes from impedances, $\\frac{V_{out}}{V_{in}} = \\frac{Z_R}{Z_R + Z_C}$.",
         "**Magnitude of gain**: gain is always a magnitude, so we use the modulus of the complex ratio.",
         "**Combining filter and amplifier**: the filter feeds the non-inverting input, so the filtered signal is boosted by $10\\,\\mathrm{dB}$."
      ],
      "rules": [
         {
               "title": "High pass filter ratio",
               "rule": "From voltage division, the ratio for a high pass filter is as follows. The magnitude removes the j.\n\n$$\\frac{V_{out}}{V_{in}} = \\frac{1}{1 + \\frac{1}{j\\omega CR}}$$\n\n$$\\left|\\frac{V_{out}}{V_{in}}\\right| = \\frac{1}{\\sqrt{1^{2} + \\frac{1}{(\\omega CR)^{2}}}}$$\n\n- $\\omega$: angular frequency, $\\omega = 2\\pi f$\n- $C$: capacitance\n- $R$: resistance\n\nUse it to find $C$ for a chosen $R$ and a required attenuation at a given frequency.",
               "diagram": {}
         },
         {
               "title": "Converting attenuation to a ratio",
               "rule": "Invert the dB formula to get the voltage ratio.\n\n$$\\frac{V_{out}}{V_{in}} = 10^{\\frac{R}{20}}$$\n\n- $R$: attenuation in dB (here $-20\\,\\mathrm{dB}$, not a resistance)\n\nUse it to turn a dB specification into a number, here $0.1$.",
               "diagram": {}
         }
      ],
      "examples": [
         {
               "question": "Design a high pass filter that has $20\\,\\mathrm{dB}$ attenuation at $200\\,\\mathrm{Hz}$, taking $R = 1\\,\\mathrm{k\\Omega}$. Find $C$.",
               "solution": {
                  "diagram": {},
                  "solution": "Attenuation of $-20\\,\\mathrm{dB}$ gives a ratio of $10^{-1} = 0.1$.\nSet the magnitude equal to $0.1$ with $\\omega = 2\\pi \\times 200$.\n$$\\frac{1}{\\sqrt{1 + \\frac{1}{(2\\pi \\times 200CR)^{2}}}} = 0.1$$\nSquare and rearrange.\n$$1 = 0.1^{2}\\left(1 + \\frac{1}{(2\\pi 200CR)^{2}}\\right)$$\n$$0.99 = \\frac{0.01}{(2\\pi 200CR)^{2}}$$\nSolve for $C$.\n$$C = \\sqrt{\\frac{0.01}{0.99\\,(2\\pi 200R)^{2}}}$$\nWith $R = 1000\\,\\Omega$ this gives $C \\approx 80\\,\\mathrm{nF}$."
               },
               "diagram": {}
         }
      ],
      "practiceQuestions": [
         {
               "question": "What filter type blocks low-frequency signals, and which component is in series with the signal?",
               "solution": {
                  "diagram": {},
                  "solution": "A high pass filter blocks low frequencies.\nThe capacitor is in series with the signal and the resistor goes to ground, with the output across the resistor."
               },
               "diagram": {}
         },
         {
               "question": "Find the voltage ratio for an attenuation of $-40\\,\\mathrm{dB}$.",
               "solution": {
                  "diagram": {},
                  "solution": "Use the inverse dB formula.\n$$\\frac{V_{out}}{V_{in}} = 10^{\\frac{-40}{20}}$$\nThe ratio is $0.01$."
               },
               "diagram": {}
         },
         {
               "question": "In the combined circuit, state the values of the amplifier and filter components and the boost applied.",
               "solution": {
                  "diagram": {},
                  "solution": "The amplifier uses $R_1 = 100\\,\\Omega$ and $R_2 = 216\\,\\Omega$.\nThe filter uses $C = 80\\,\\mathrm{nF}$ and $R = 1\\,\\mathrm{k\\Omega}$ feeding the non-inverting input.\nThe filtered signal is boosted by $10\\,\\mathrm{dB}$."
               },
               "diagram": {}
         }
      ],
      "summary": {
         "diagram": {},
         "summaryContent": "A high pass filter ($C$ in series, $R$ to ground) blocks low frequencies. For $-20\\,\\mathrm{dB}$ at $200\\,\\mathrm{Hz}$ with $R = 1\\,\\mathrm{k\\Omega}$, $C = 80\\,\\mathrm{nF}$. Feeding it into the non-inverting amplifier boosts the filtered signal by $10\\,\\mathrm{dB}$.\n- Ideal op-amp golden rules: $V_{+} = V_{-}$ with negative feedback, inputs draw no current.\n- Ideal properties: infinite input impedance, zero output impedance, infinite gain."
      },
      "shortMessage": "Well done finishing the material, now practise the calculations and revise the golden rules."
   }
   ]
}
type FullNoteViewerProps = {
   note?: DeepDiveNote;
   noteName?: string;
}

export default function FullNoteViewer ({ note = demoNote, noteName }: FullNoteViewerProps) {
   const { showModal } = useModal();
   const router = useRouter();
   const lineStyles: React.CSSProperties = { whiteSpace: "pre-line" };
   const [sectionIndex, setSectionIndex] = useState<number>(0);
   const [noteOpenSections, setNoteOpenSections] = useState<string[]>(['key_concepts']);
   const [showPracticeSolutions, setShowPracticeSolutions] = useState(false);
   const [noteSections, setNoteSections] = useState(
      note.note.reduce((section: any, agg: any) => {
         const sectionIndex = note.note.indexOf(section);
         return agg[sectionIndex] = sectionIndex == 0 ? true : false;
      }, {})
   );

   useEffect(() => {
      setNoteOpenSections(prev => (['key_concepts']))
      setShowPracticeSolutions(false);
   }, [sectionIndex])

   function scrollAllToTop() {
      document.scrollingElement?.scrollTo({ top: 0, behavior: "instant" });
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
         if (el.scrollTop !== 0) {
            el.scrollTo({ top: 0, behavior: "smooth" });
         }
      });
   }

   function handleToggleSection (sectionIndex: number) {
      setNoteSections((prev: any) => ({
         ...prev, [`${sectionIndex}`]: !(prev[`${sectionIndex}`]),
      }))
   }

   function isSectionOpen (sectionIndex: number) {
      return noteSections[`${sectionIndex}`];
   }

   function isSectionOpenChevron (sectionIndex: number) {
      const iconProps = { color: "#000", size: 20, strokeWidth: 3 }
      return (noteSections[`${sectionIndex}`]) ? <ChevronDown {...iconProps} /> : <ChevronRight {...iconProps} />;
   }

   function handleToggleNoteSection (sectionName: string) {
      setNoteOpenSections(prev => (
         prev.includes(sectionName)
            ? [ ...prev.filter(section => section !== sectionName) ]
            : [ ...prev, sectionName ]
      ))
   }

   function isNoteSectionOpenChevron (sectionName: string) {
      const iconProps = { color: "#000", size: 20, strokeWidth: 3 }
      return (noteOpenSections.includes(sectionName)) ? <ChevronDown {...iconProps} /> : <ChevronRight {...iconProps} />;
   }

   function currNoteSect () {
      return note.note[sectionIndex];
   }
   
   function hasDiagram (diagram: object) {
      return Object.keys(diagram).includes("type");
   }

   function handleGotoPreviousSection () {
      setSectionIndex(prev => ((prev > 1) ? prev-1 : prev));
      scrollAllToTop();
   }
   
   function handleGotoNextSection () {
      setSectionIndex(prev => ((prev == (note.note.length-1)) ? (note.note.length-1) : prev+1));
      scrollAllToTop();
   }
   
   const noteSectionTitleClassname = "text-xl bold-700 mb-05 full accent-color-gradient-dark-text cursor-pointer no-select"
   const noteSectionClassname = "text-m fit bold-700 mt-1 accent-color-gradient-dark-text cursor-pointer dfb align-center gap-5"
   const diagramSize = 420;

   return (
      <div className="note note-viewer-container">
         {noteName && <div className="text-m full">{noteName}</div>}

         <div className="box full pd-2">
            <div className="text-m full bold-600">Your Progress</div>
            <div className="text-xs full mb-1">{sectionIndex+1} of {note.note.length} sections</div>
            <ProgressBar percentage={((sectionIndex+1)/note.note.length)*100} />
         </div>

         <AnimatePresence mode="wait" initial={false}>
            <motion.div
               key={sectionIndex}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.4, ease: "easeIn" }}
            >
               <div className="text-xl bold-700 mb-05 full accent-color-gradient-dark-text">{currNoteSect().title}</div>
               <div className="text-xxs pd-05 line-height-17" style={lineStyles}><RenderMarkdown content={currNoteSect().overview} /></div>
               {hasDiagram(currNoteSect().diagram) && (
                  <div className="box full pd-15">
                     <StudyDiagram diagram={currNoteSect().diagram} size={diagramSize} />
                  </div>
               )}
               <Spacing size={1} />

               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("key_concepts")}>
                     Key Concepts {isNoteSectionOpenChevron("key_concepts")}
                  </div>
                  {noteOpenSections.includes("key_concepts") ? <>
                     {currNoteSect().key_concepts.map((keyConcept, index) => (
                        <div className="text-xxs pd-05" style={lineStyles} key={index}>
                           <RenderMarkdown content={`${keyConcept}`} />
                        </div>
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("rules")}>
                     Rules {isNoteSectionOpenChevron("rules")}
                  </div>
                  {noteOpenSections.includes("rules") ? <>
                     {currNoteSect().rules.map((rule, index) => (
                        (typeof rule == "string")
                           ? (
                              <div className="text-xxs pd-05" style={lineStyles} key={index}>
                                 <RenderMarkdown content={rule} />
                              </div>
                           )
                           : (
                              <div className="text-xxs pd-05 dfb column mb-15" style={lineStyles} key={index}>
                                 <div className="text-xs bold-600 full"><u><RenderMarkdown content={rule.title} styles={{lineHeight:2}} /></u></div>
                                 <div className="text-xxs full pdx-1"><RenderMarkdown content={rule.rule} /></div>
                                 {/* <div className="text-xxs full pdx-1">
                                    <RenderMarkdown content={rule.diagram} />
                                 </div> */}
                              </div>
                           )
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("examples")}>
                     Examples {isNoteSectionOpenChevron("examples")}
                  </div>
                  {noteOpenSections.includes("examples") ? <>
                     {currNoteSect().examples.map((example, index) => (
                        <div className="text-xxs pd-05 dfb column mb-15 pdx-1" style={lineStyles} key={index}>
                           <div className="text-xs full">
                              <div className="text-xs bold-600 full"><u>Example {index+1}</u></div>
                              <RenderMarkdown content={example.question} styles={{lineHeight:2}} />
                           </div>
                           {hasDiagram(example.diagram) && (
                              <div className="box full pd-15">
                                 <StudyDiagram diagram={example.diagram} size={diagramSize} />
                              </div>
                           )}
                           <div className="text-xxs full">
                              <div className="text-xs bold-600 full"><u>Solution {index+1}</u></div>
                              <div className="text-xxs full">
                                 <RenderMarkdown content={example.solution.solution} />
                              </div>
                              {hasDiagram(example.diagram) && (
                                 <div className="box full pd-15">
                                    <StudyDiagram diagram={example.solution.diagram} size={diagramSize} />
                                 </div>
                              )}
                           </div>
                        </div>
                     ))}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("questions")}>
                     Practice Questions {isNoteSectionOpenChevron("questions")}
                  </div>
                  {noteOpenSections.includes("questions") ? <>
                     <div className="box full dfb column gap-05">
                        {currNoteSect().practiceQuestions.map((question, index) => (
                           <div className="text-xxs pd-05 dfb column pdx-1" style={lineStyles} key={index}>
                              <div className="text-xs full">
                                 <RenderMarkdown content={`**${index+1}** - ${question.question}`} styles={{lineHeight:2}} />
                              </div>
                           </div>
                        ))}
                     </div>
                     {(showPracticeSolutions) ? (<>
                        <br />
                        <div className="text-m fit bold-700 accent-color-gradient-dark-text">Solutions</div>
                        <div className="box full pd-1">
                           <button className="xxs pd-12 pdx-2 accent-color-50 radius-20" onClick={() => setShowPracticeSolutions(false)}>
                              <EyeOff size={17} /> Hide Solutions
                           </button>
                        </div>
                        <div className="box full dfb column gap-20">
                           {currNoteSect().practiceQuestions.map((question, index) => (
                              <div className="text-xxs pd-05 dfb column pdx-1" style={lineStyles} key={index}>
                                 <div className="text-xxs full">
                                    <div className="text-xs bold-600 full"><u>Solution {index+1}</u></div>
                                    <div className="box full">
                                       <RenderMarkdown content={question.solution.solution} />
                                    </div>
                                    {hasDiagram(question.solution.diagram) && (
                                       <div className="box full">
                                          <StudyDiagram diagram={question.solution.diagram} size={diagramSize} />
                                       </div>
                                    )}
                                 </div>
                              </div>
                           ))}
                        </div>
                     </>) : (<>
                        <div className="box full dfb wrap gap-10 pd-1">
                           <button className="xxs pd-14 pdx-2 accent-color-50 radius-20" onClick={() => setShowPracticeSolutions(true)}>
                              <Eye size={17} /> Show Solutions
                           </button>
                        </div>
                     </>)}
                  </> : <br />}
               </Card>
               <Spacing size={1} />
               
               <Card styles={NoteSectionCardStyles}>
                  <div className={noteSectionClassname} onClick={() => handleToggleNoteSection("summary")}>
                     Summary {isNoteSectionOpenChevron("summary")}
                  </div>

                  {noteOpenSections.includes("summary") ? <>
                     <div className="box full pd-15">
                        <RenderMarkdown content={currNoteSect().summary.summaryContent} />
                     </div>
                     {hasDiagram(currNoteSect().summary.diagram) && (
                        <div className="box full">
                           <StudyDiagram diagram={currNoteSect().summary.diagram} size={diagramSize} />
                        </div>
                     )}
                  </> : <></>}
                  
                  <div className="text-xxs full pd-1">{currNoteSect().shortMessage}</div>
                  <div className="box full pd-1 dfb wrap gap-10">
                     {(sectionIndex > 0) && (
                        <button className="xxs pd-14 pdx-2 outline-black tiny-shadow radius-20" onClick={handleGotoPreviousSection}>
                           <ChevronLeft size={17} /> Previous Section
                        </button>
                     )}
                     {(sectionIndex < (note.note.length-1)) && (
                        <button className="xxs pd-14 pdx-2 accent-hover tiny-shadow radius-20" onClick={handleGotoNextSection}>
                           Next Section <ChevronRight size={17} />
                        </button>
                     )}
                  </div>
               </Card>
               <Spacing size={2} />
            </motion.div>
         </AnimatePresence>
         
      </div>
   )
}
