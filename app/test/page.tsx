'use client'
import AppWrapper from "@/components/AppWrapper/AppWrapper"
import FullNoteViewer from "@/components/NoteViewer/FullNoteViewer";

const circuitDemos = [
  {
    "title": "RC low-pass filter",
    "description": "Take the output across C1. The cutoff frequency is about 15.9 kHz.",
    "circuit": {
      "components": [
        {
          "id": "V1",
          "type": "ac_source",
          "position": {
            "column": "left",
            "row": 1
          },
          "label": "AC input"
        },
        {
          "id": "R1",
          "type": "resistor",
          "position": {
            "column": "central",
            "row": 0
          },
          "label": "1 kΩ",
          "rotation": 0
        },
        {
          "id": "C1",
          "type": "capacitor",
          "position": {
            "column": "right",
            "row": 1
          },
          "label": "10 nF"
        }
      ],
      "nets": [
        {
          "id": "input",
          "label": "Vin",
          "pins": [
            "V1.1",
            "R1.1"
          ]
        },
        {
          "id": "output",
          "label": "Vout",
          "pins": [
            "R1.2",
            "C1.1"
          ]
        },
        {
          "id": "return",
          "label": "0 V",
          "pins": [
            "C1.2",
            "V1.2"
          ]
        }
      ]
    }
  },
  {
    "title": "RC high-pass filter",
    "description": "Take the output across R1. The cutoff frequency is about 159 Hz.",
    "circuit": {
      "components": [
        {
          "id": "V1",
          "type": "ac_source",
          "position": {
            "column": "left",
            "row": 1
          },
          "label": "AC input"
        },
        {
          "id": "C1",
          "type": "capacitor",
          "position": {
            "column": "central",
            "row": 0
          },
          "label": "100 nF",
          "rotation": 0
        },
        {
          "id": "R1",
          "type": "resistor",
          "position": {
            "column": "right",
            "row": 1
          },
          "label": "10 kΩ"
        }
      ],
      "nets": [
        {
          "id": "input",
          "label": "Vin",
          "pins": [
            "V1.1",
            "C1.1"
          ]
        },
        {
          "id": "output",
          "label": "Vout",
          "pins": [
            "C1.2",
            "R1.1"
          ]
        },
        {
          "id": "return",
          "label": "0 V",
          "pins": [
            "R1.2",
            "V1.2"
          ]
        }
      ]
    }
  },
  {
    "title": "Op-amp voltage follower",
    "description": "The output feeds back to the inverting input. With suitable supply rails, Vout follows Vin. Supply pins are omitted.",
    "circuit": {
      "components": [
        {
          "id": "V1",
          "type": "dc_source",
          "position": {
            "column": "left",
            "row": 1
          },
          "label": "1 V"
        },
        {
          "id": "U1",
          "type": "op_amp",
          "position": {
            "column": "central",
            "row": 0
          },
          "label": "Buffer"
        },
        {
          "id": "RL",
          "type": "resistor",
          "position": {
            "column": "right",
            "row": 1
          },
          "label": "10 kΩ"
        }
      ],
      "nets": [
        {
          "id": "input",
          "label": "Vin",
          "pins": [
            "V1.+",
            "U1.+"
          ]
        },
        {
          "id": "feedback",
          "label": "Vout",
          "pins": [
            "U1.out",
            "RL.1",
            "U1.-"
          ]
        },
        {
          "id": "return",
          "label": "0 V",
          "pins": [
            "V1.-",
            "RL.2"
          ]
        }
      ]
    }
  },
  {
    "title": "NPN lamp switch",
    "description": "Closing S1 supplies base current through R1 and lights the lamp. R2 pulls the base low when S1 opens.",
    "circuit": {
      "components": [
        {
          "id": "V1",
          "type": "dc_source",
          "position": {
            "column": "left",
            "row": 1
          },
          "label": "5 V"
        },
        {
          "id": "S1",
          "type": "switch",
          "position": {
            "column": "left",
            "row": 0
          },
          "label": "Control",
          "rotation": 0
        },
        {
          "id": "R1",
          "type": "resistor",
          "position": {
            "column": "central",
            "row": 0
          },
          "label": "1 kΩ",
          "rotation": 0
        },
        {
          "id": "L1",
          "type": "lamp",
          "position": {
            "column": "right",
            "row": 0
          },
          "label": "5 V · 20 mA"
        },
        {
          "id": "Q1",
          "type": "npn",
          "position": {
            "column": "right",
            "row": 1
          },
          "label": "NPN"
        },
        {
          "id": "R2",
          "type": "resistor",
          "position": {
            "column": "central",
            "row": 2
          },
          "label": "100 kΩ"
        }
      ],
      "nets": [
        {
          "id": "supply",
          "label": "+5 V",
          "pins": [
            "V1.+",
            "S1.1",
            "L1.1"
          ]
        },
        {
          "id": "control",
          "pins": [
            "S1.2",
            "R1.1"
          ]
        },
        {
          "id": "base",
          "pins": [
            "Q1.B",
            "R1.2",
            "R2.1"
          ]
        },
        {
          "id": "collector",
          "pins": [
            "L1.2",
            "Q1.C"
          ]
        },
        {
          "id": "return",
          "label": "0 V",
          "pins": [
            "V1.-",
            "R2.2",
            "Q1.E"
          ]
        }
      ]
    }
  },
  {
    "title": "Two lamps in parallel",
    "description": "Closing S1 puts the full 6 V supply across each lamp. The switch is shown closed.",
    "circuit": {
      "components": [
        {
          "id": "V1",
          "type": "dc_source",
          "position": {
            "column": "left",
            "row": 1
          },
          "label": "6 V"
        },
        {
          "id": "S1",
          "type": "switch",
          "position": {
            "column": "central",
            "row": 0
          },
          "label": "Closed",
          "rotation": 0,
          "closed": true
        },
        {
          "id": "L1",
          "type": "lamp",
          "position": {
            "column": "central",
            "row": 1
          },
          "label": "6 V"
        },
        {
          "id": "L2",
          "type": "lamp",
          "position": {
            "column": "right",
            "row": 1
          },
          "label": "6 V"
        }
      ],
      "nets": [
        {
          "id": "supply",
          "pins": [
            "V1.+",
            "S1.1"
          ]
        },
        {
          "id": "switched",
          "pins": [
            "S1.2",
            "L1.1",
            "L2.1"
          ]
        },
        {
          "id": "return",
          "label": "0 V",
          "pins": [
            "V1.-",
            "L1.2",
            "L2.2"
          ]
        }
      ]
    }
  }
]

const mafsDemos = [
  {
    title: "Gradient from two points",
    type: "mafs",
    xRange: [-2, 5],
    yRange: [-3, 9],
    elements: [
      { kind: "polynomial", coefficients: [2, 1] },
      { kind: "vector", from: [1, 3], to: [3, 3] },
      { kind: "vector", from: [3, 3], to: [3, 7] },
      { kind: "point", at: [1, 3] },
      { kind: "point", at: [3, 7] },
    ],
    caption: "Moving from (1, 3) to (3, 7) gives a run of 2 and a rise of 4. The gradient is 4 ÷ 2 = 2.",
  },
  {
    title: "Simultaneous equations",
    type: "mafs",
    xRange: [-1, 6],
    yRange: [-2, 8],
    elements: [
      { kind: "polynomial", coefficients: [1, 1] },
      { kind: "polynomial", coefficients: [-1, 7] },
      { kind: "point", at: [3, 4] },
    ],
    caption: "The lines y = x + 1 and y = 7 − x meet at (3, 4). Those coordinates satisfy both equations.",
  },
  {
    title: "A repeated root",
    type: "mafs",
    xRange: [-2, 6],
    yRange: [-2, 7],
    elements: [
      { kind: "polynomial", coefficients: [1, -4, 4] },
      { kind: "point", at: [2, 0] },
    ],
    caption: "The curve y = (x − 2)² touches the x-axis at (2, 0) and turns upwards. Both factors give the same root, x = 2.",
  },
  {
    title: "Three roots of a cubic",
    type: "mafs",
    xRange: [-3, 3],
    yRange: [-5, 5],
    elements: [
      { kind: "polynomial", coefficients: [1, 0, -4, 0] },
      { kind: "point", at: [-2, 0] },
      { kind: "point", at: [0, 0] },
      { kind: "point", at: [2, 0] },
    ],
    caption: "The cubic y = x³ − 4x factors into x(x − 2)(x + 2). Each factor gives one of the three x-axis crossings.",
  },
  {
    title: "Translation of a parabola",
    type: "mafs",
    xRange: [-3, 6],
    yRange: [-2, 8],
    elements: [
      { kind: "polynomial", coefficients: [1, 0, 0] },
      { kind: "polynomial", coefficients: [1, -6, 11] },
      { kind: "vector", from: [0, 0], to: [3, 2] },
      { kind: "point", at: [0, 0] },
      { kind: "point", at: [3, 2] },
    ],
    caption: "The arrow joins the two vertices. Shifting y = x² three units right and two up gives y = (x − 3)² + 2.",
  },
  {
    title: "Tangent to a curve",
    type: "mafs",
    xRange: [-2, 4],
    yRange: [-2, 8],
    elements: [
      { kind: "polynomial", coefficients: [1, 0, 0] },
      { kind: "polynomial", coefficients: [2, -1] },
      { kind: "point", at: [1, 1] },
    ],
    caption: "At (1, 1), the tangent y = 2x − 1 has the same gradient as y = x². Differentiating gives dy/dx = 2x, so the gradient there is 2.",
  },
  {
    title: "Vector addition",
    type: "mafs",
    xRange: [-1, 6],
    yRange: [-1, 5],
    elements: [
      { kind: "vector", from: [0, 0], to: [3, 1] },
      { kind: "vector", from: [3, 1], to: [4, 3] },
      { kind: "vector", from: [0, 0], to: [4, 3] },
    ],
    caption: "Follow (3, 1), then (1, 2), tip to tail. The single arrow from the origin to (4, 3) shows their sum.",
  },
  {
    title: "Perpendicular vectors",
    type: "mafs",
    xRange: [-3, 5],
    yRange: [-2, 5],
    elements: [
      { kind: "vector", from: [0, 0], to: [3, 1] },
      { kind: "vector", from: [0, 0], to: [-1, 3] },
    ],
    caption: "Rotating (3, 1) anticlockwise by 90° gives (−1, 3). Their dot product confirms the right angle: 3 × (−1) + 1 × 3 = 0.",
  },
  {
    title: "Maximum height of a ball",
    type: "mafs",
    xRange: [-0.5, 4.5],
    yRange: [-2, 22],
    elements: [
      { kind: "polynomial", coefficients: [-5, 20, 0] },
      { kind: "point", at: [0, 0] },
      { kind: "point", at: [2, 20] },
      { kind: "point", at: [4, 0] },
    ],
    caption: "Read x as time in seconds and y as height in metres. From launch to landing (0 ≤ x ≤ 4), the ball reaches its highest point of 20 m at 2 s.",
  },
  {
    title: "Displacement from a velocity–time graph",
    type: "mafs",
    xRange: [-1, 7],
    yRange: [-3, 6],
    elements: [
      { kind: "polynomial", coefficients: [-1, 4] },
      { kind: "point", at: [0, 4] },
      { kind: "point", at: [4, 0] },
      { kind: "point", at: [6, -2] },
    ],
    caption: "Time is in seconds and velocity is in m/s. From 0 to 4 s, the triangle above the axis gives +8 m. From 4 to 6 s, the triangle below gives −2 m. Total displacement is 6 m.",
  },
]


export default function page() {

   return (
		<AppWrapper>
      <FullNoteViewer />
         {/* <div className="box full pd-2">
            {mafsDemos.map((data, index) => (
               <figure key={index} style={{ maxWidth: 640 }}>
                  <h2>{data.title}</h2>
                  <MafsDiagram graph={data as any} />
                  <figcaption>{data.caption}</figcaption>
               </figure>
            ))}
         </div>

         <div className="box full pd-2">
            {circuitDemos.map(({ title, description, circuit }) => (
               <figure key={title}>
                  <h2>{title}</h2>
                  <CircuitDiagram circuit={circuit as Circuit} title={title} size={520} />
                  <figcaption>{description}</figcaption>
               </figure>
            ))}
         </div> */}
		</AppWrapper>
    )
}
