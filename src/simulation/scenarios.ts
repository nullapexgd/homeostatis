import type { Action, Mission } from './types.ts';

export const actions: Record<Action, { label: string; explanation: string }> = {
  rest: { label: 'Rest', explanation: 'Your muscles do less work. They need less oxygen and make less heat.' },
  exercise: { label: 'Exercise', explanation: 'Your muscles need more fuel and oxygen. Your heart and lungs start to work faster.' },
  walk: { label: 'Walk', explanation: 'Your muscles pull on your bones to move your legs. Walking takes less energy than running.' },
  drink: { label: 'Drink water', explanation: 'Water moves from your gut into your blood over time. It helps replace the water you lose.' },
  eat: { label: 'Eat a snack', explanation: 'Your gut breaks down the snack. Sugar from the food reaches your blood a little at a time.' },
  shade: { label: 'Move into the shade', explanation: 'The shade lets less heat reach you. It is easier for your body to cool down.' },
  warm: { label: 'Go somewhere warm', explanation: 'Warmer air slows heat loss. As your body warms up, your muscles shiver less.' },
  breathe: { label: 'Take a quiet break', explanation: 'The game lowers the stress signal during a quiet break. Your heart and breathing begin to slow.' },
};

export const actionLabels = Object.fromEntries(
  Object.entries(actions).map(([action, { label }]) => [action, label]),
) as Record<Action, string>;

const firstMissions: Mission[] = [
  {
    id: '1',
    title: 'A normal day',
    situation: 'You are sitting at your desk. Even while you sit still, your body is busy.',
    goal: 'Keep your body steady and look at the heart.',
    hint: 'Watch your heart rate. Open the heart in the body view to see where the blood goes.',
    systems: ['circulatory', 'nervous'],
    actions: ['rest', 'walk', 'drink'],
    duration: 60,
    objectives: [
      { label: 'Keep your body near its resting state for 15 seconds', seconds: 15, meets: ({ state }) => state.heartRate <= 85 && state.oxygen >= 95 },
      { label: 'Explore the circulatory system', seconds: 0.1, meets: ({ explored }) => explored.includes('circulatory') },
    ],
    debrief: 'Homeostasis means keeping the inside of your body steady as things change around you. Even at rest, your heart keeps sending blood to your cells. Your brain helps set its pace.',
  },
  {
    id: '2',
    title: 'On the running track',
    situation: 'It is your turn to run a short lap. Your legs will need more fuel as you pick up speed.',
    goal: 'Run a short lap, then let your heart and breathing slow down.',
    hint: 'Choose Exercise. When the first goal is checked off, choose Rest.',
    systems: ['muscular', 'skeletal', 'respiratory', 'circulatory'],
    actions: ['exercise', 'rest', 'walk', 'drink'],
    duration: 60,
    objectives: [
      { label: 'Keep running for 18 seconds', seconds: 18, meets: ({ environment, state }) => environment.activity >= 0.7 && state.heartRate >= 95 },
      { label: 'After your lap, let your heart rate drop below 90', seconds: 6, meets: ({ movingTicks, environment, state }) => movingTicks >= 180 && environment.activity < 0.15 && state.heartRate < 90 },
    ],
    bands: { heartRate: [55, 151, 40] },
    debrief: 'Working muscles use more oxygen and make more carbon dioxide. Your breathing and heart rate rise to keep up. Your muscles pull on bones to move you around the track.',
  },
  {
    id: '3',
    title: 'A hot summer day',
    situation: 'You have been playing soccer in the sun. Your body temperature is rising and you are losing water.',
    goal: 'Help your body cool down while staying hydrated.',
    hint: 'Move into the shade and rest to slow heat gain. Then drink water and give it time to reach your blood.',
    systems: ['integumentary', 'nervous', 'circulatory', 'urinary'],
    actions: ['drink', 'rest', 'shade', 'exercise'],
    duration: 60,
    start: { state: { temperature: 38.45, hydration: 84, heartRate: 129, sweat: 0.66, skinFlow: 0.85 }, environment: { ambient: 38, activity: 0.82 } },
    objectives: [
      { label: 'Cool to 37.8 °C or below for 8 seconds', seconds: 8, meets: ({ state }) => state.temperature <= 37.8 },
      { label: 'Bring hydration up to 90 or above', seconds: 6, meets: ({ state }) => state.hydration >= 90 },
    ],
    bands: { temperature: [36.5, 38, 1.6] },
    debrief: 'Your brain senses heat. Blood vessels near your skin widen and more heat can escape. Sweat cools the skin as it dries, but costs you water. Your kidneys help save water when supplies are low.',
  },
  {
    id: '4',
    title: 'Waiting in the cold',
    situation: 'You are waiting outside on a cold morning. Your muscles have started to shiver.',
    goal: 'Find a warmer spot and let shivering ease.',
    hint: 'Watch what your body does for a moment. Choose Go somewhere warm, then compare your temperature and shivering.',
    systems: ['nervous', 'muscular', 'integumentary'],
    actions: ['warm', 'rest', 'walk', 'exercise'],
    duration: 60,
    start: { state: { temperature: 35.95, shivering: 0.72, skinFlow: 0.12 }, environment: { ambient: 3 } },
    objectives: [
      { label: 'Warm back up to 36.7 °C or above', seconds: 9, meets: ({ state }) => state.temperature >= 36.7 },
      { label: 'Spend 10 seconds in a warm place with little shivering', seconds: 10, meets: ({ environment, state }) => environment.ambient >= 20 && state.shivering < 0.17 },
    ],
    bands: { temperature: [36.25, 37.8, 1.4] },
    debrief: 'Shivering is a series of quick muscle movements that make heat. Blood vessels near the skin narrow so less heat leaves the body. In a warmer place, these responses ease.',
  },
  {
    id: '5',
    title: 'After lunch',
    situation: 'You have a snack after a busy morning. Your cells need fuel, but blood sugar does not rise all at once.',
    goal: 'Eat a snack and watch blood sugar rise, then settle.',
    hint: 'Eat one snack. Open Advanced view to follow blood sugar, also called glucose. Give the body time to respond.',
    systems: ['digestive', 'endocrine'],
    actions: ['eat', 'rest', 'walk', 'drink'],
    duration: 60,
    start: { state: { glucose: 86, energy: 80 } },
    objectives: [
      { label: 'Eat once and let blood sugar reach 108 mg/dL', seconds: 0.1, meets: ({ peakGlucose, actionTicks }) => actionTicks.eat !== undefined && peakGlucose >= 108 },
      { label: 'After the rise, let blood sugar settle to 106 mg/dL or less', seconds: 4, meets: ({ peakGlucose, state }) => peakGlucose >= 108 && state.glucose <= 106 },
    ],
    bands: { glucose: [78, 139, 35] },
    debrief: 'Your gut breaks down food. As sugar reaches the blood, the pancreas releases insulin. Insulin helps cells take up sugar and helps the body store some for later.',
  },
  {
    id: '6',
    title: 'Running low on water',
    situation: 'You have been out on a long walk and forgot to take water breaks. Your heart is working harder than usual.',
    goal: 'Bring hydration back up and give your heart a break.',
    hint: 'Drink water and wait for it to enter the blood. Watch the hydration number before deciding whether to drink again.',
    systems: ['urinary', 'endocrine', 'circulatory'],
    actions: ['drink', 'rest', 'walk', 'shade'],
    duration: 60,
    start: { state: { hydration: 72, bloodVolume: 79, heartRate: 112, bloodPressure: 77 }, environment: { ambient: 26, activity: 0.26 } },
    objectives: [
      { label: 'Bring hydration up to 92 or above', seconds: 8, meets: ({ state }) => state.hydration >= 92 },
      { label: 'Let your heart rate remain at 94 or below', seconds: 8, meets: ({ state }) => state.heartRate <= 94 },
    ],
    bands: { hydration: [85, 106, 26] },
    debrief: 'When water runs low, a hormone called ADH helps your kidneys save water. Blood volume can fall as you lose water. A faster heartbeat helps make up for the reduced blood volume.',
  },
  {
    id: '7',
    title: 'A sick day',
    situation: 'Your body is responding to a pretend infection. You feel tired, but your immune system is already at work.',
    goal: 'Give your body time to recover while keeping water and energy available.',
    hint: 'Choose Rest, drink if hydration is low, and look at the immune system. The challenge will fade as the body responds.',
    systems: ['immune', 'circulatory', 'endocrine'],
    actions: ['rest', 'drink', 'eat', 'walk', 'exercise'],
    duration: 60,
    start: { state: { temperature: 37.55, hydration: 86, energy: 79, immunity: 0.35 }, environment: { infection: 0.95, activity: 0.22 } },
    objectives: [
      { label: 'Rest with hydration at 90 or above for 8 seconds', seconds: 8, meets: ({ state, environment }) => state.hydration >= 90 && environment.activity <= 0.12 },
      { label: 'After the immune response rises, watch it ease', seconds: 5, meets: ({ immunePeak, state, environment }) => immunePeak >= 0.4 && state.immunity <= 0.42 && environment.infection <= 0.35 },
    ],
    bands: { temperature: [36.5, 38.3, 1.65], energy: [63, 100, 45] },
    debrief: 'Immune cells find and fight threats. Your body may use more energy or run warmer during an immune response. This game uses an imaginary infection. A fever alone cannot tell you what caused it.',
  },
  {
    id: '8',
    title: 'Time to recover',
    situation: 'Practice is over. Your legs feel heavy after jumping and running.',
    goal: 'Ease the load on your joints and let your muscles recover.',
    hint: 'Choose Rest. Compare the energy reading before and after the break. Open the skeletal system to see how the joints carry weight.',
    systems: ['skeletal', 'muscular', 'respiratory'],
    actions: ['rest', 'walk', 'exercise', 'drink', 'eat'],
    duration: 60,
    start: { state: { energy: 64, fatigue: 57, jointLoad: 0.85, respiratoryRate: 31, heartRate: 139 }, environment: { activity: 0.71 } },
    objectives: [
      { label: 'Rest with low joint load for 12 seconds', seconds: 12, meets: ({ environment, state }) => environment.activity <= 0.12 && state.jointLoad <= 0.15 },
      { label: 'Bring fatigue down to 32 or less', seconds: 5, meets: ({ state }) => state.fatigue <= 32 },
    ],
    bands: { heartRate: [55, 149, 39], energy: [55, 100, 40] },
    debrief: 'Bones support your weight and joints let your legs bend. Your muscles pull on bones to make you move. Rest lowers joint load and lets tired muscles recover.',
  },
  {
    id: '9',
    title: 'Before the big game',
    situation: 'You are waiting to play. You have hardly moved, but your heart is beating fast.',
    goal: 'Take a quiet break and see what happens to your racing heart.',
    hint: 'Choose Take a quiet break. Look at the brain and the glands that send stress signals.',
    systems: ['nervous', 'endocrine', 'circulatory'],
    actions: ['breathe', 'rest', 'walk', 'drink'],
    duration: 60,
    start: { state: { heartRate: 111, respiratoryRate: 23, hormones: 24 }, environment: { stress: 1 } },
    objectives: [
      { label: 'Take a quiet break and let the stress signal drop', seconds: 7, meets: ({ environment, actionTicks }) => actionTicks.breathe !== undefined && environment.stress <= 0.28 },
      { label: 'Let your heart rate settle at 88 or below', seconds: 7, meets: ({ state }) => state.heartRate <= 88 },
    ],
    bands: { heartRate: [56, 115, 42] },
    debrief: 'Your brain can make your heart race before you start moving. Hormones such as adrenaline carry part of that signal. As the signal fades, your heart and breathing can slow down again.',
  },
];

const finale: Mission = {
  id: '10',
  title: 'The final balance',
  situation: 'It is hot near the end of field day. You have been moving hard, sweating, and using up fuel.',
  goal: 'Cool down, replace lost water, and refuel.',
  hint: 'Start with shade and rest. Drink water and eat a snack, then follow your readings as your body recovers.',
  systems: [...new Set(firstMissions.flatMap(mission => mission.systems))],
  actions: ['rest', 'shade', 'drink', 'eat', 'walk', 'exercise'],
  duration: 75,
  start: {
    state: { temperature: 38.6, hydration: 76, energy: 64, glucose: 80, fatigue: 38, heartRate: 134, bloodVolume: 82 },
    environment: { activity: 0.8, ambient: 38 },
  },
  objectives: [
    { label: 'Return below 37.8 °C and above 90 hydration', seconds: 10, meets: ({ state }) => state.temperature <= 37.8 && state.hydration >= 90 },
    { label: 'Refuel and bring energy to 78 or above', seconds: 6, meets: ({ state, actionTicks }) => actionTicks.eat !== undefined && state.energy >= 78 },
    { label: 'Rest until fatigue drops to 24 or less', seconds: 5, meets: ({ state, environment }) => environment.activity <= 0.15 && state.fatigue <= 24 },
  ],
  bands: { temperature: [36.5, 38, 1.7], hydration: [85, 107, 28], energy: [62, 100, 45] },
  debrief: 'A change in one system can affect many others. Slower muscles need less oxygen and make less heat. Skin releases heat, kidneys save water, and your gut and hormones help deliver and balance fuel.',
};

export const missions = [...firstMissions, finale];

export const demo: Mission = {
  ...firstMissions[2],
  id: 'demo',
  title: 'Teacher demo · A hot summer day',
  duration: 28,
  objectives: [
    { label: 'Cool to 37.9 °C or below', seconds: 3, meets: ({ state }) => state.temperature <= 37.9 },
    { label: 'Bring hydration up to 89 or above', seconds: 3, meets: ({ state }) => state.hydration >= 89 },
  ],
};

export const tutorial: Mission = {
  ...firstMissions[1],
  id: 'tutorial',
  title: 'First steps',
  situation: 'You are at rest. Try moving, watch your readings change, then recover.',
  goal: 'Walk for a few seconds, then rest until your heart slows down.',
  hint: 'Press Start, then choose Walk. When the first box is checked, choose Rest. Look at the heart in the body view.',
  actions: ['walk', 'rest'],
  duration: 35,
  objectives: [
    { label: 'Walk for 6 seconds', seconds: 6, meets: ({ environment }) => environment.activity >= 0.25 },
    { label: 'Stop and let your heart rate drop below 84', seconds: 5, meets: ({ movingTicks, environment, state }) => movingTicks >= 60 && environment.activity < 0.15 && state.heartRate < 84 },
  ],
};

export const missionById = new Map([...missions, demo, tutorial].map(mission => [mission.id, mission]));
