# Physiology model

HOMEOSTASIS is a simplified educational simulation. It is not a medical diagnostic or treatment tool.

## Time and behavior

The engine is independent of React, 3D, browser rendering rate, and network requests. A fixed 0.1-second explicit Euler step updates bounded variables from the previous step. Rate coefficients specify change per simulated second. Controllers that approach a target use the form `next = current + (target - current) × step / timeConstant`. There is no random input. The same initial values and commands applied at the same simulation steps yield the same history and score.

The Worker and main-thread fallback use the same runtime. The browser samples at up to about 10 times per wall-clock second while active. Pause preserves partial step time. The timer stops when hidden and ignores foreground scheduling interruptions over 500 ms. Reset restores the mission's original body, environment, objectives, clock, score and log. At higher speeds, the engine performs the same steps in less wall time. The graph history keeps up to 120 simulated seconds at one sample per second.

Nine campaign missions run for one minute each. The final mission runs for 75 seconds. At 1×, the campaign has 10 minutes and 15 seconds of simulation time. Some real physiological responses would be slower or more variable. The demo and tutorial use the same model with shorter mission deadlines and different objectives.

## Variables

| Variable | Display unit | Resting example | Interpretation |
| --- | --- | ---: | --- |
| Heart rate | Beats/min | 72 | Responses to energy demand, heat, pressure, hydration, and stress |
| Breathing rate | Breaths/min | 14 | Automatic breathing speed responds to movement and carbon dioxide |
| Blood oxygen | % | 98 | Estimated arterial oxygen saturation. Blood flow affects oxygen delivery separately |
| Body temperature | °C | 37 | Core temperature with environmental, muscular, skin, and fever effects |
| Blood glucose | mg/dL | 92 | Blood sugar after food is absorbed and the body adjusts |
| Cardiac output | L/min | 5.04 | Estimated blood flow, heart rate multiplied by estimated liters per beat |
| Blood pressure | mmHg | 92 | Estimated mean arterial pressure, averaged through a heartbeat |
| Hydration, blood volume, electrolyte concentration, carbon dioxide | Index | 100 | 100 is this model body's reference. The score is not a percent of actual water, blood, dissolved salts, or carbon dioxide |
| Energy and fatigue | Index (0–100) | 100 / 0 | Available fuel and accumulated tiredness |
| Metabolic demand | Multiple | 1× | Demand compared with the model at rest |
| Immune activity, sweat, skin blood flow, shivering, joint load | Index (0–1) | Varies | Illustrative outputs for body processes and movement |
| Hormone signaling | Index (0–100) | 0 | Combines glucose control, stress, and water-conservation signals |

Resting examples are starting settings for a fictional body. Coefficients, bounds, target bands, and mission cutoffs were chosen to make feedback visible and missions teachable. They are gameplay parameters. No age- or person-specific standard is encoded.

## Feedback and coupling

- Activity increases energy demand, carbon dioxide production, heat, and joint load. Rising demand and carbon dioxide stimulate breathing, and the heart pumps faster. Estimated cardiac output and oxygen saturation together determine oxygen delivery used in the fatigue calculation. The starting estimate of 0.07 L per heartbeat gives roughly 5 L/min at rest, consistent with the order of magnitude described in the textbook for a resting adult. [Cardiac physiology](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology), [Gas exchange](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange), [Nervous system control of muscle tension](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-4-nervous-system-control-of-muscle-tension)
- The temperature controller responds to warmer or cooler conditions through opposing changes in sweat, blood flow near the skin, and muscle shivering. The sweat controller loses effectiveness when hydration falls. These coefficients summarize heat exchange and may make recovery start within seconds in play. [Homeostasis](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-5-homeostasis), [Energy and heat balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance)
- Water enters a gut reservoir and is absorbed gradually. Sweating and activity increase loss. The kidney loss term goes down when water is scarce and up when water is plentiful. Less water lowers the volume available to circulate and may raise heart rate. Kidney effects use a water-balance shortcut and omit separate hormone transport, salt pools, and urine measurements. [Water balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/26-2-water-balance), [Vascular homeostasis](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system)
- A snack fills a food reservoir. Nutrients enter blood gradually, increasing glucose and available energy. High glucose promotes a removal term representing insulin action. Low glucose prompts a smaller replenishment term representing stored-sugar release. The model approximates trends with a single reservoir and does not represent separate sugars, meals, or disease states. [The endocrine pancreas](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas)
- A fictional infection increases immune activity, energy use, and the temperature target. Its burden decays under the abstract immune response. Rest lowers demand and improves game recovery. This model has no named pathogen, immune-cell populations, transmission, or disease predictions. [Innate immune response](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-2-barrier-defenses-and-the-innate-immune-response)
- A scenario stress signal affects breathing, heart rate, pressure, and the hormone index. Choosing a quiet break speeds decay of this fictional signal. Joint load follows movement intensity and fatigue. This mechanic teaches that muscles and bones work together. It does not simulate individual joints or injury. [Central control](https://openstax.org/books/anatomy-and-physiology-2e/pages/15-3-central-control)

## Rules in code

For each fixed step, the engine compares the scored vitals with the mission's target bands. Each excursion is divided by its severity width and clamped to 0–1. The worst excursion at that step contributes to accumulated stress. The balance score is 60 times one minus the time-average stress. This gives brief excursions a small weight and lets different missions accept different values, such as a faster heartbeat during a run.

Completed objectives earn an even share of 25 points. Most require an uninterrupted hold and stay checked after they are earned. Each explored relevant system contributes once to the 15 understanding points. The total uses rounded component scores and stays within 0–100. A mission ends in failure after eight continuous seconds in the critical zone, or if its deadline arrives with missing goals. Sandbox has the same physics and status display without objectives or scoring. The engine has no connection to clinical devices or standards.
