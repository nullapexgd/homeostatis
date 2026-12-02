import type { ReferenceId } from './references.ts'

export const systemIds = [
  'circulatory', 'respiratory', 'digestive', 'nervous', 'endocrine',
  'skeletal', 'muscular', 'integumentary', 'urinary', 'immune',
] as const

export type SystemId = (typeof systemIds)[number]

type Connection = { id: SystemId; text: string }

type Organ = {
  name: string
  system: SystemId
  function: string
  homeostasis: string
  connections: readonly Connection[]
}

export const organById = {
  heart: {
    name: 'Heart', system: 'circulatory',
    function: 'A muscle pump in the chest. Its right side sends blood to the lungs. Its left side sends blood through the rest of the body.',
    homeostasis: 'The heart can beat faster to move more oxygen to active muscles.',
    connections: [{ id: 'respiratory', text: 'Blood picks up fresh oxygen in the lungs.' }, { id: 'nervous', text: 'Nerves help adjust how fast the heart beats.' }],
  },
  'blood-vessels': {
    name: 'Blood vessels', system: 'circulatory',
    function: 'Arteries carry blood away from the heart, veins carry it back, and tiny capillaries let materials pass between blood and cells.',
    homeostasis: 'Wider vessels near the skin can carry more warm blood to the surface so heat can escape.',
    connections: [{ id: 'integumentary', text: 'Blood brings heat to the skin.' }, { id: 'urinary', text: 'Blood vessels carry blood to and from the kidneys.' }],
  },
  lungs: {
    name: 'Lungs', system: 'respiratory',
    function: 'Oxygen passes from tiny air sacs into the blood. Carbon dioxide, a waste gas, moves from blood into the sacs to be breathed out.',
    homeostasis: 'The lungs keep oxygen coming in and remove carbon dioxide as cells make it.',
    connections: [{ id: 'circulatory', text: 'Blood moves gases between the lungs and body cells.' }, { id: 'muscular', text: 'The diaphragm pulls downward to help air come in.' }],
  },
  airways: {
    name: 'Airways', system: 'respiratory',
    function: 'The windpipe and its branches carry air in and out of the lungs. Mucus traps some dust and germs.',
    homeostasis: 'Open airways help the lungs exchange gases. Trapping particles helps protect the air sacs.',
    connections: [{ id: 'immune', text: 'Mucus helps keep some germs away from lung tissue.' }],
  },
  stomach: {
    name: 'Stomach', system: 'digestive',
    function: 'A muscular pouch that mixes food with acid and enzymes. Enzymes are proteins that help break food down.',
    homeostasis: 'The stomach sends small amounts of partly digested food onward so the intestines can absorb nutrients.',
    connections: [{ id: 'muscular', text: 'Smooth muscle in the stomach wall churns food.' }],
  },
  liver: {
    name: 'Liver', system: 'digestive',
    function: 'Makes bile to help digest fats. It can also store glucose, a sugar, in a form called glycogen.',
    homeostasis: 'The liver stores fuel after a meal and can release glucose into the blood between meals.',
    connections: [{ id: 'endocrine', text: 'Hormones from the pancreas help tell the liver when to store or release glucose.' }],
  },
  intestines: {
    name: 'Intestines', system: 'digestive',
    function: 'The small intestine absorbs most nutrients. The large intestine absorbs more water and forms stool.',
    homeostasis: 'Nutrients and water move into the body so cells can use them.',
    connections: [{ id: 'circulatory', text: 'Blood carries many absorbed nutrients to the liver and the rest of the body.' }, { id: 'immune', text: 'Lymph vessels inside the small intestine take up much of the fat you eat.' }],
  },
  brain: {
    name: 'Brain', system: 'nervous',
    function: 'Receives information, controls movement, and helps run automatic jobs such as breathing.',
    homeostasis: 'A small area called the hypothalamus senses changes such as heat and helps start cooling or warming responses.',
    connections: [{ id: 'integumentary', text: 'The brain can signal sweat glands through nerves.' }, { id: 'endocrine', text: 'Parts of the brain control the release of some hormones.' }],
  },
  'spinal-cord': {
    name: 'Spinal cord', system: 'nervous',
    function: 'Carries signals between the brain and most of the body. It also helps handle some fast responses called reflexes.',
    homeostasis: 'Reflexes and signals help you respond quickly when your surroundings change.',
    connections: [{ id: 'skeletal', text: 'The bones of the spine surround and protect the spinal cord.' }],
  },
  nerves: {
    name: 'Nerves', system: 'nervous',
    function: 'Bundles of fibers that carry messages between the brain or spinal cord and other parts of your body.',
    homeostasis: 'Nerves bring in news about changes and carry signals that help the body react.',
    connections: [{ id: 'muscular', text: 'Motor nerves tell skeletal muscles when to pull.' }, { id: 'circulatory', text: 'Automatic nerve signals help adjust heart rate and blood flow.' }],
  },
  pituitary: {
    name: 'Pituitary gland', system: 'endocrine',
    function: 'A small gland at the base of the brain. It releases hormones that guide growth and some other glands.',
    homeostasis: 'It releases a water-saving hormone made in the brain that tells the kidneys to return more water to blood.',
    connections: [{ id: 'nervous', text: 'The hypothalamus in the brain directs many pituitary signals.' }, { id: 'urinary', text: 'The kidneys respond to the water-saving signal.' }],
  },
  thyroid: {
    name: 'Thyroid gland', system: 'endocrine',
    function: 'A gland at the front of the neck that makes hormones that guide how fast many cells use energy.',
    homeostasis: 'Thyroid hormones help set the usual pace of energy use and heat production.',
    connections: [{ id: 'nervous', text: 'Signals from the brain help control thyroid hormone production through the pituitary.' }],
  },
  pancreas: {
    name: 'Pancreas', system: 'endocrine',
    function: 'Makes hormones that adjust blood sugar and digestive juices that help break down food.',
    homeostasis: 'Insulin helps bring blood sugar down after a meal. Glucagon helps bring it up when it gets low.',
    connections: [{ id: 'digestive', text: 'Digestive juices travel from the pancreas to the small intestine.' }, { id: 'circulatory', text: 'Blood carries insulin and glucagon to cells elsewhere.' }],
  },
  adrenals: {
    name: 'Adrenal glands', system: 'endocrine',
    function: 'A pair of glands above the kidneys. They make hormones for stress responses and salt balance.',
    homeostasis: 'One hormone signals the kidneys to keep sodium, a mineral in salt. Another helps the body react quickly to stress.',
    connections: [{ id: 'urinary', text: 'The kidneys respond to the sodium-saving hormone.' }, { id: 'nervous', text: 'The nervous system can trigger adrenal release of adrenaline.' }],
  },
  skull: {
    name: 'Skull', system: 'skeletal',
    function: 'Bones of the head form a case around the brain and give the face its shape.',
    homeostasis: 'Bone helps protect the brain, which coordinates many automatic body responses.',
    connections: [{ id: 'nervous', text: 'The skull surrounds the brain.' }],
  },
  'rib-cage': {
    name: 'Rib cage', system: 'skeletal',
    function: 'The ribs and breastbone protect your chest. Muscles between the ribs can lift them during breathing.',
    homeostasis: 'Rib movement helps the chest expand so the lungs can take in air.',
    connections: [{ id: 'respiratory', text: 'Your lungs sit inside the rib cage.' }, { id: 'circulatory', text: 'Your heart sits between the lungs, behind the breastbone.' }],
  },
  spine: {
    name: 'Spine', system: 'skeletal',
    function: 'Stacked bones called vertebrae support your body and surround your spinal cord.',
    homeostasis: 'It protects a key path for signals that connect the brain to the body.',
    connections: [{ id: 'nervous', text: 'The spinal cord runs through the spine.' }],
  },
  'limb-bones': {
    name: 'Arm and leg bones', system: 'skeletal',
    function: 'Support your limbs and act as levers at joints. A lever helps a muscle move a limb.',
    homeostasis: 'Bones hold minerals like calcium. Marrow in some bones makes new blood cells.',
    connections: [{ id: 'muscular', text: 'Muscles use tendons to pull on bones.' }, { id: 'immune', text: 'Some bone marrow makes cells that defend against germs.' }],
  },
  muscles: {
    name: 'Skeletal muscles', system: 'muscular',
    function: 'Muscles attached to the skeleton pull on bones. Groups of muscles work together to move and hold you upright.',
    homeostasis: 'Moving and shivering both make heat. Active muscles use more fuel and oxygen.',
    connections: [{ id: 'skeletal', text: 'Bones and joints give muscles a way to move the body.' }, { id: 'circulatory', text: 'Blood brings oxygen and fuel to working muscles.' }],
  },
  diaphragm: {
    name: 'Diaphragm', system: 'muscular',
    function: 'A sheet of muscle under the lungs. When it contracts, it moves down and makes room for the lungs to expand.',
    homeostasis: 'Its movements support the breaths that bring in oxygen and carry out carbon dioxide.',
    connections: [{ id: 'respiratory', text: 'The diaphragm moves air through the lungs by changing chest volume.' }, { id: 'nervous', text: 'Nerves bring breathing signals to the diaphragm.' }],
  },
  skin: {
    name: 'Skin', system: 'integumentary',
    function: 'Covers and protects your body. Sensors in your skin help you notice touch, warmth, and cold.',
    homeostasis: 'Skin helps keep water in, germs out, and body temperature in balance.',
    connections: [{ id: 'nervous', text: 'Skin sensors send signals to the nervous system.' }, { id: 'circulatory', text: 'More warm blood near the skin can help release heat.' }],
  },
  'sweat-glands': {
    name: 'Sweat glands', system: 'integumentary',
    function: 'Tiny glands in the skin release water containing a little salt.',
    homeostasis: 'Sweat removes heat as it dries. Sweating also uses body water.',
    connections: [{ id: 'nervous', text: 'Nerves can send the signal to sweat.' }, { id: 'urinary', text: 'As sweat uses water, the kidneys can help save what remains.' }],
  },
  kidneys: {
    name: 'Kidneys', system: 'urinary',
    function: 'Filter blood, return needed water and other materials to it, and send waste and extra water away as urine.',
    homeostasis: 'Kidneys balance water, minerals called electrolytes, and acids. Their water control also helps regulate blood pressure.',
    connections: [{ id: 'circulatory', text: 'Blood flows through the kidneys so waste can be removed.' }, { id: 'endocrine', text: 'Hormones help tell the kidneys how much water and salt to keep.' }],
  },
  bladder: {
    name: 'Bladder', system: 'urinary',
    function: 'A stretchy, muscular pouch that stores urine until it leaves the body.',
    homeostasis: 'Stores separated waste until the body can release it.',
    connections: [{ id: 'nervous', text: 'Nerves tell you when your bladder is full.' }],
  },
  ureters: {
    name: 'Ureters', system: 'urinary',
    function: 'Two narrow tubes that carry urine from the kidneys to the bladder.',
    homeostasis: 'They provide a path for the waste and extra water the kidneys remove from blood.',
    connections: [{ id: 'muscular', text: 'Smooth muscles in the tube walls help push urine along.' }],
  },
  'lymph-nodes': {
    name: 'Lymph nodes', system: 'immune',
    function: 'Small filters along lymph vessels. Immune cells in the nodes check a fluid called lymph for germs.',
    homeostasis: 'Nodes help defenses find a problem while lymph vessels return extra tissue fluid to the blood.',
    connections: [{ id: 'circulatory', text: 'Lymph returns to large veins near the neck.' }],
  },
  spleen: {
    name: 'Spleen', system: 'immune',
    function: 'Filters blood, removes worn-out red blood cells, and houses immune cells that look for germs in the blood.',
    homeostasis: 'It helps keep blood healthy by clearing old cells and helping defend against certain germs.',
    connections: [{ id: 'circulatory', text: 'Blood vessels carry blood through the spleen.' }],
  },
  thymus: {
    name: 'Thymus', system: 'immune',
    function: 'A small organ behind the upper breastbone where immune cells called T cells develop.',
    homeostasis: 'It helps prepare T cells to respond to threats while usually leaving healthy body cells alone.',
    connections: [{ id: 'circulatory', text: 'Mature T cells travel to other places through the blood.' }],
  },
  'bone-marrow': {
    name: 'Bone marrow', system: 'immune',
    function: 'Soft tissue inside some bones. Red marrow makes blood cells, including white blood cells that fight germs.',
    homeostasis: 'Replaces worn-out blood cells and supplies new immune cells.',
    connections: [{ id: 'skeletal', text: 'Marrow sits inside bones.' }, { id: 'circulatory', text: 'Red blood cells made in marrow carry oxygen.' }],
  },
} as const satisfies Record<string, Organ>

export type OrganId = keyof typeof organById

type System = {
  name: string
  shortName: string
  color: string
  organs: readonly OrganId[]
  structures: string
  functions: string
  homeostasis: string
  connections: readonly Connection[]
  example: string
  gameplay: string
  mission: number
  references: readonly ReferenceId[]
  advanced: string
}

const systems = {
  circulatory: {
    name: 'Cardiovascular system', shortName: 'Circulation', color: '#E87979',
    organs: ['heart', 'blood-vessels'], structures: 'Heart, blood, arteries, veins, and capillaries',
    functions: 'Moves blood. Blood delivers oxygen, nutrients, and hormones. It also picks up wastes such as carbon dioxide.',
    homeostasis: 'Changes heart rate and where blood flows to meet different needs, from running to cooling off.',
    connections: [{ id: 'respiratory', text: 'The heart sends blood to the lungs to trade carbon dioxide for oxygen.' }, { id: 'urinary', text: 'Blood brings wastes to the kidneys for removal.' }],
    example: 'After a sprint, you can feel your pulse speed up because your working muscles need more oxygen and fuel.',
    gameplay: 'Start moving, then rest. Watch how your heart rate rises and falls.', mission: 2,
    references: ['heart', 'vessels'],
    advanced: 'Cardiac output is the amount of blood your heart pumps in one minute. It depends on heart rate and how much blood leaves the heart with each beat, called stroke volume.',
  },
  respiratory: {
    name: 'Respiratory system', shortName: 'Breathing', color: '#67CCE5',
    organs: ['lungs', 'airways'], structures: 'Nose, mouth, windpipe, branching airways, lungs, air sacs, and diaphragm',
    functions: 'Brings in oxygen and gets rid of carbon dioxide, a waste gas made by your cells.',
    homeostasis: 'Changes how fast and how deeply you breathe as your body uses oxygen and makes carbon dioxide.',
    connections: [{ id: 'circulatory', text: 'Blood picks up oxygen at tiny air sacs in the lungs and delivers it to cells.' }, { id: 'nervous', text: 'The brain uses signals about blood gases to adjust breathing.' }],
    example: 'You breathe harder on a steep hill because your muscles are working harder and making more carbon dioxide.',
    gameplay: 'Run, then slow down. In Advanced mode, see how breathing changes while blood oxygen usually stays steady.', mission: 2,
    references: ['lungs', 'homeostasis'],
    advanced: 'The tiny air sacs are called alveoli. Gases move across their thin walls by diffusion, from where there is more to where there is less.',
  },
  digestive: {
    name: 'Digestive system', shortName: 'Digestion', color: '#EBA66A',
    organs: ['stomach', 'liver', 'intestines'], structures: 'Mouth, saliva glands, food pipe, stomach, intestines, liver, gallbladder, pancreas, rectum, and anus',
    functions: 'Breaks down food into small parts the body can use. Takes in nutrients and water and passes leftover material as stool.',
    homeostasis: 'Supplies fuel, water, and building materials so cells can do their jobs.',
    connections: [{ id: 'endocrine', text: 'Hormones help control digestion and respond when sugar enters the blood.' }, { id: 'circulatory', text: 'Blood carries many nutrients away from the intestines.' }],
    example: 'After you eat a sandwich, parts of the bread are broken down into glucose, a sugar your body can use for fuel.',
    gameplay: 'Eat a snack in the game and wait. Watch energy recover as food is broken down and absorbed.', mission: 5,
    references: ['digestion', 'glucose'],
    advanced: 'Enzymes help split large food molecules into smaller parts. Bile, made by the liver and stored in the gallbladder, breaks fat into droplets so enzymes can reach it.',
  },
  nervous: {
    name: 'Nervous system', shortName: 'Nerves', color: '#E8C968',
    organs: ['brain', 'spinal-cord', 'nerves'], structures: 'Brain, spinal cord, nerves, and sense organs',
    functions: 'Senses changes, processes information, and sends fast signals. Helps control movement, breathing, heart rate, and sweating.',
    homeostasis: 'Detects changes and tells other systems how to respond, often before you notice anything.',
    connections: [{ id: 'integumentary', text: 'Skin sensors report warmth and cold, and nerves help start sweating.' }, { id: 'endocrine', text: 'The brain and hormone glands work together in responses such as stress and thirst.' }],
    example: 'When you step into the cold, you may shiver without deciding to. Nerve signals help start the response.',
    gameplay: 'Move into the shade and wait. See how temperature changes and sweat slows as your brain senses cooling.', mission: 3,
    references: ['nerves', 'senses', 'homeostasis'],
    advanced: 'The autonomic nervous system runs many automatic jobs. One branch helps the body respond to stress. Another helps it settle back toward rest.',
  },
  endocrine: {
    name: 'Endocrine system', shortName: 'Hormones', color: '#C4A9EF',
    organs: ['pituitary', 'thyroid', 'pancreas', 'adrenals'], structures: 'Pituitary, thyroid, parathyroid and adrenal glands, hormone-making cells in the pancreas, ovaries, and testes',
    functions: 'Makes hormones, chemical messages that travel in blood. They guide things like growth, stress responses, and the way you use fuel.',
    homeostasis: 'Hormones help keep blood sugar and body water in balance by telling organs when to store, use, or release materials.',
    connections: [{ id: 'digestive', text: 'As food enters the blood, insulin helps cells use or store sugar.' }, { id: 'urinary', text: 'Hormones can signal the kidneys to save more water.' }],
    example: 'After lunch, the pancreas releases insulin. This helps many cells take in glucose from the blood.',
    gameplay: 'Eat once, then watch the blood sugar line in Advanced mode. Give the body time to bring it back down.', mission: 5,
    references: ['hormones', 'glucose', 'fluids'],
    advanced: 'Insulin and glucagon are part of a negative feedback loop. When blood sugar rises, insulin helps lower it. When blood sugar falls, glucagon tells the liver to release glucose.',
  },
  skeletal: {
    name: 'Skeletal system', shortName: 'Skeleton', color: '#D5DCE6',
    organs: ['skull', 'rib-cage', 'spine', 'limb-bones'], structures: 'Bones, joints, cartilage, ligaments, and bone marrow',
    functions: 'Supports the body, protects organs, and lets muscles move bones at joints. Bone marrow makes new blood cells.',
    homeostasis: 'Bones store minerals such as calcium, protect organs that help keep the body steady, and house the tissue that makes blood cells.',
    connections: [{ id: 'muscular', text: 'Muscles pull on bones to bend and straighten joints.' }, { id: 'immune', text: 'Marrow inside bones makes white blood cells.' }],
    example: 'Your thigh and shin bones act as levers when you push off the ground to jump.',
    gameplay: 'Find the leg bones in the recovery mission. Then rest and see how the load on your joints eases.', mission: 8,
    references: ['bones', 'muscles'],
    advanced: 'Bone is living tissue. Cells break down and rebuild it throughout life. A parathyroid hormone helps control calcium in the blood, in part by changing the exchange with bone.',
  },
  muscular: {
    name: 'Muscular system', shortName: 'Muscles', color: '#E88876',
    organs: ['muscles', 'diaphragm'], structures: 'Skeletal muscles, diaphragm, and tendons. Muscle tissue also forms the heart and lines many organs.',
    functions: 'Moves the body and holds it upright. Muscles also help you breathe and make heat as they work.',
    homeostasis: 'Shivering makes heat when you are cold. During exercise, muscles work with the lungs and heart to keep fuel and oxygen coming in.',
    connections: [{ id: 'skeletal', text: 'Tendons connect muscles to bones so a muscle pull can move a limb.' }, { id: 'respiratory', text: 'The diaphragm and muscles between the ribs change the shape of the chest during breathing.' }],
    example: 'When you shiver at a bus stop, rapid muscle activity makes heat, using extra fuel.',
    gameplay: 'Switch from exercise to rest and watch your energy recover and body heat ease.', mission: 8,
    references: ['muscles', 'homeostasis'],
    advanced: 'Skeletal muscle pulls on bones. Smooth muscle moves material through organs such as the stomach. Cardiac muscle contracts to pump blood.',
  },
  integumentary: {
    name: 'Integumentary system', shortName: 'Skin', color: '#E6B896',
    organs: ['skin', 'sweat-glands'], structures: 'Skin, hair, nails, sweat glands, and oil glands',
    functions: 'Forms the outer covering of the body. It senses touch and temperature, protects against germs, and helps control water loss.',
    homeostasis: 'Sweat removes heat as it dries. Widening blood vessels near your skin can help release heat, too.',
    connections: [{ id: 'circulatory', text: 'Blood vessels send more warm blood near the skin when you are hot.' }, { id: 'nervous', text: 'Nerves help the skin report temperature and start sweating.' }],
    example: 'After soccer, sweat drying from your arms can cool your skin. You lose water in the process.',
    gameplay: 'Try shade, rest, and drinking water during soccer. Watch what happens to heat and hydration.', mission: 3,
    references: ['skin', 'homeostasis'],
    advanced: 'Vasodilation means that blood vessels widen. This can carry more heat to your skin. Evaporation happens when liquid sweat turns into vapor and carries heat away.',
  },
  urinary: {
    name: 'Urinary system', shortName: 'Urinary', color: '#C697E2',
    organs: ['kidneys', 'ureters', 'bladder'], structures: 'Kidneys, ureters, bladder, and urethra',
    functions: 'Filters blood and removes liquid waste. The body also gets rid of wastes in other ways, such as breathing out carbon dioxide.',
    homeostasis: 'Controls how much water and salt stay in the body. It helps keep the right balance of acids and supports blood pressure.',
    connections: [{ id: 'endocrine', text: 'A water-saving hormone tells the kidneys when to keep more water.' }, { id: 'circulatory', text: 'The kidneys filter blood, returning most water and useful materials to it.' }],
    example: 'After sweating for a while, your kidneys may save more water and make less urine.',
    gameplay: 'Drink water. Wait for the body to take it in and watch the hydration meter and kidney explanation.', mission: 6,
    references: ['kidneys', 'fluids'],
    advanced: 'A nephron is a tiny working unit in a kidney. It filters fluid from blood. Its tubule returns materials the body needs, such as water and some salts.',
  },
  immune: {
    name: 'Immune and lymphatic systems', shortName: 'Immune & lymph', color: '#86D0AD',
    organs: ['lymph-nodes', 'spleen', 'thymus', 'bone-marrow'], structures: 'White blood cells, lymph vessels and nodes, spleen, thymus, tonsils, and bone marrow',
    functions: 'Defends the body against germs. Lymph vessels return extra fluid from tissues to the blood and absorb some fats from the gut.',
    homeostasis: 'Defense cells help limit damage from infection. Fluid returned to blood helps keep tissues and circulation in balance.',
    connections: [{ id: 'integumentary', text: 'Skin blocks many germs and has immune cells of its own.' }, { id: 'circulatory', text: 'Blood and lymph help immune cells travel around the body.' }],
    example: 'Nodes in your neck can swell during an infection as immune cells gather and multiply.',
    gameplay: 'Rest in the sick-day mission and watch how immune activity, heat, and energy can change together.', mission: 7,
    references: ['immunity', 'homeostasis'],
    advanced: 'Innate defenses act quickly against many threats. Adaptive defenses target specific threats and can remember them. Immune signals can raise the body’s temperature target. Fever alone cannot identify what caused an illness.',
  },
} satisfies Record<SystemId, System>

export const curriculum: (System & { id: SystemId })[] = systemIds.map(id => ({ id, ...systems[id] }))

export const systemById = Object.fromEntries(curriculum.map(system => [system.id, system])) as Record<SystemId, (typeof curriculum)[number]>
