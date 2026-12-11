export type QuizSubject = "math" | "science" | "english";
export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const QUIZ_BANK: Record<QuizSubject, QuizQuestion[]> = {
  math: [
    {id:"math-01",question:"What is 8 × 7?",options:["54","56","58","64"],answer:1,explanation:"8 groups of 7 make 56."},
    {id:"math-02",question:"What is 144 ÷ 12?",options:["10","11","12","14"],answer:2,explanation:"12 × 12 = 144, so 144 ÷ 12 = 12."},
    {id:"math-03",question:"Which fraction is equal to one half?",options:["2/3","2/4","3/5","1/3"],answer:1,explanation:"2/4 simplifies to 1/2 when the numerator and denominator are divided by 2."},
    {id:"math-04",question:"What is 25% of 200?",options:["25","40","50","75"],answer:2,explanation:"25% is one quarter, and one quarter of 200 is 50."},
    {id:"math-05",question:"What is the perimeter of a square with side 6 cm?",options:["12 cm","18 cm","24 cm","36 cm"],answer:2,explanation:"A square has four equal sides: 4 × 6 = 24 cm."},
    {id:"math-06",question:"Which number is a prime number?",options:["21","27","29","33"],answer:2,explanation:"29 has exactly two factors: 1 and 29."},
    {id:"math-07",question:"What is 3/4 written as a decimal?",options:["0.25","0.5","0.75","1.25"],answer:2,explanation:"3 divided by 4 equals 0.75."},
    {id:"math-08",question:"Solve: 15 + 6 × 2",options:["42","27","21","36"],answer:1,explanation:"Multiply first: 6 × 2 = 12. Then 15 + 12 = 27."},
    {id:"math-09",question:"What is the area of a rectangle 8 cm long and 5 cm wide?",options:["13 cm²","26 cm²","40 cm²","80 cm²"],answer:2,explanation:"Area = length × width = 8 × 5 = 40 cm²."},
    {id:"math-10",question:"What is the smallest common multiple of 4 and 6?",options:["8","10","12","24"],answer:2,explanation:"12 is the smallest number divisible by both 4 and 6."},
    {id:"math-11",question:"What is 0.6 + 0.25?",options:["0.31","0.75","0.85","0.95"],answer:2,explanation:"Write 0.6 as 0.60; 0.60 + 0.25 = 0.85."},
    {id:"math-12",question:"A triangle has angles 60° and 70°. What is the third angle?",options:["40°","50°","60°","70°"],answer:1,explanation:"Angles in a triangle add to 180°. 180 − 60 − 70 = 50°."},
    {id:"math-13",question:"What is the value of 9²?",options:["18","72","81","99"],answer:2,explanation:"9² means 9 × 9, which equals 81."},
    {id:"math-14",question:"Which is the largest fraction?",options:["1/2","2/3","3/8","5/12"],answer:1,explanation:"2/3 is about 0.667, larger than the other options."},
    {id:"math-15",question:"A book costs ₹80. What is the cost of 5 books?",options:["₹350","₹380","₹400","₹450"],answer:2,explanation:"5 × ₹80 = ₹400."},
    {id:"math-16",question:"What is the average of 4, 6 and 8?",options:["5","6","7","8"],answer:1,explanation:"(4 + 6 + 8) ÷ 3 = 18 ÷ 3 = 6."},
    {id:"math-17",question:"Which Roman numeral represents 50?",options:["X","L","C","D"],answer:1,explanation:"The Roman numeral L represents 50."},
    {id:"math-18",question:"Convert 2.5 metres into centimetres.",options:["25 cm","125 cm","200 cm","250 cm"],answer:3,explanation:"1 metre = 100 cm, so 2.5 metres = 250 cm."},
    {id:"math-19",question:"What is 7 × (10 − 4)?",options:["28","36","42","70"],answer:2,explanation:"First 10 − 4 = 6. Then 7 × 6 = 42."},
    {id:"math-20",question:"A number increased by 9 becomes 20. What is the number?",options:["9","11","12","29"],answer:1,explanation:"Subtract 9 from 20: 20 − 9 = 11."},
    {id:"math-21",question:"How many degrees are in a straight angle?",options:["90°","120°","180°","360°"],answer:2,explanation:"A straight angle forms a straight line and measures 180°."},
    {id:"math-22",question:"What is the place value of 7 in 5,742?",options:["7","70","700","7,000"],answer:2,explanation:"The 7 is in the hundreds place, so its value is 700."},
    {id:"math-23",question:"What is 5³?",options:["15","25","75","125"],answer:3,explanation:"5³ = 5 × 5 × 5 = 125."},
    {id:"math-24",question:"A car travels 120 km in 2 hours. What is its average speed?",options:["40 km/h","50 km/h","60 km/h","80 km/h"],answer:2,explanation:"Speed = distance ÷ time = 120 ÷ 2 = 60 km/h."},
    {id:"math-25",question:"What is ⅕ of 45?",options:["5","9","15","20"],answer:1,explanation:"45 ÷ 5 = 9."},
    {id:"math-26",question:"Which shape has exactly one pair of parallel sides?",options:["Square","Rectangle","Trapezium","Equilateral triangle"],answer:2,explanation:"A trapezium has one pair of parallel sides."},
    {id:"math-27",question:"What is the next number: 3, 6, 12, 24, …?",options:["30","36","42","48"],answer:3,explanation:"Each number is doubled. 24 × 2 = 48."},
    {id:"math-28",question:"What is 18% of 50?",options:["5","8","9","18"],answer:2,explanation:"0.18 × 50 = 9."},
    {id:"math-29",question:"If x + 7 = 19, what is x?",options:["10","11","12","13"],answer:2,explanation:"Subtract 7 from both sides: x = 19 − 7 = 12."},
    {id:"math-30",question:"How many faces does a cube have?",options:["4","6","8","12"],answer:1,explanation:"A cube has six square faces."},
    {id:"math-31",question:"What is 2 hours 30 minutes in minutes?",options:["120","130","150","230"],answer:2,explanation:"2 hours = 120 minutes; 120 + 30 = 150 minutes."},
    {id:"math-32",question:"What is the median of 2, 5, 7, 9, 12?",options:["5","7","8","9"],answer:1,explanation:"The median is the middle value in an ordered list. It is 7."},
    {id:"math-33",question:"Which number is divisible by 3?",options:["124","235","318","421"],answer:2,explanation:"The digits of 318 add to 12, which is divisible by 3."},
    {id:"math-34",question:"What is the circumference of a circle with radius r?",options:["πr²","2πr","πd²","r²"],answer:1,explanation:"The circumference formula is 2πr, or π times the diameter."},
    {id:"math-35",question:"A shop gives a ₹20 discount on a ₹150 item. What is the sale price?",options:["₹120","₹130","₹140","₹170"],answer:1,explanation:"Sale price = ₹150 − ₹20 = ₹130."},
  ],
  science: [
    {id:"science-01",question:"Which process do green plants use to make food?",options:["Respiration","Photosynthesis","Digestion","Fermentation"],answer:1,explanation:"Photosynthesis uses light energy to make glucose from water and carbon dioxide."},
    {id:"science-02",question:"What is the chemical formula for water?",options:["CO₂","O₂","H₂O","NaCl"],answer:2,explanation:"A water molecule contains two hydrogen atoms and one oxygen atom."},
    {id:"science-03",question:"Which planet is known as the Red Planet?",options:["Venus","Mars","Jupiter","Mercury"],answer:1,explanation:"Iron-rich dust gives Mars its reddish appearance."},
    {id:"science-04",question:"Which organ pumps blood around the human body?",options:["Lungs","Brain","Heart","Kidneys"],answer:2,explanation:"The heart is a muscular organ that pumps blood through the circulatory system."},
    {id:"science-05",question:"What gas do humans need for cellular respiration?",options:["Nitrogen","Oxygen","Carbon dioxide","Helium"],answer:1,explanation:"Cells use oxygen to release energy from food during aerobic respiration."},
    {id:"science-06",question:"What is the closest star to Earth?",options:["Sirius","Polaris","The Sun","Alpha Centauri"],answer:2,explanation:"The Sun is our nearest star and the centre of the solar system."},
    {id:"science-07",question:"Which part of a plant absorbs most water from soil?",options:["Flower","Roots","Fruit","Stem tip"],answer:1,explanation:"Root hairs absorb water and dissolved minerals from the soil."},
    {id:"science-08",question:"At sea level, what is the boiling point of pure water?",options:["0°C","50°C","100°C","150°C"],answer:2,explanation:"Pure water boils at approximately 100°C at standard atmospheric pressure."},
    {id:"science-09",question:"Which force pulls objects toward Earth?",options:["Magnetism","Gravity","Friction","Electricity"],answer:1,explanation:"Gravity attracts objects with mass toward one another."},
    {id:"science-10",question:"Which material is a good conductor of electricity?",options:["Rubber","Plastic","Copper","Dry wood"],answer:2,explanation:"Copper allows electric charges to flow easily and is widely used in wires."},
    {id:"science-11",question:"Which blood cells help the body fight infection?",options:["Red blood cells","White blood cells","Platelets","Plasma"],answer:1,explanation:"White blood cells are part of the immune system and help defend against pathogens."},
    {id:"science-12",question:"What is the main source of energy for Earth's weather?",options:["The Moon","The Sun","Volcanoes","Ocean tides"],answer:1,explanation:"Solar energy heats Earth's surface and atmosphere, driving winds and the water cycle."},
    {id:"science-13",question:"Which state of matter has a fixed shape and fixed volume?",options:["Solid","Liquid","Gas","Plasma"],answer:0,explanation:"A solid keeps its own shape and volume under ordinary conditions."},
    {id:"science-14",question:"Which vitamin can the body make with help from sunlight?",options:["Vitamin A","Vitamin B12","Vitamin C","Vitamin D"],answer:3,explanation:"Sunlight helps the skin produce vitamin D."},
    {id:"science-15",question:"Which part of the human body controls most activities?",options:["Liver","Brain","Stomach","Skin"],answer:1,explanation:"The brain processes information and coordinates many body functions."},
    {id:"science-16",question:"What is the change from liquid water to water vapour called?",options:["Freezing","Condensation","Evaporation","Melting"],answer:2,explanation:"Evaporation occurs when liquid molecules gain enough energy to enter the gas state."},
    {id:"science-17",question:"Which planet has prominent rings?",options:["Earth","Saturn","Mars","Venus"],answer:1,explanation:"Saturn is famous for its extensive system of icy rings."},
    {id:"science-18",question:"Which nutrient is the body's main quick source of energy?",options:["Carbohydrates","Vitamins","Minerals","Water"],answer:0,explanation:"Carbohydrates are broken down into sugars that cells can use for energy."},
    {id:"science-19",question:"What do we call animals that eat only plants?",options:["Carnivores","Herbivores","Omnivores","Decomposers"],answer:1,explanation:"Herbivores feed mainly on plants or plant material."},
    {id:"science-20",question:"Which instrument measures temperature?",options:["Barometer","Thermometer","Compass","Anemometer"],answer:1,explanation:"A thermometer measures how hot or cold something is."},
    {id:"science-21",question:"Which layer protects Earth from much of the Sun's harmful ultraviolet radiation?",options:["Ozone layer","Cloud layer","Mantle","Crust"],answer:0,explanation:"Ozone in the stratosphere absorbs much of the Sun's ultraviolet radiation."},
    {id:"science-22",question:"Which simple machine is a sloping surface?",options:["Pulley","Lever","Inclined plane","Wheel and axle"],answer:2,explanation:"An inclined plane helps move objects up or down with less force over a longer distance."},
    {id:"science-23",question:"What is the basic unit of life?",options:["Atom","Cell","Tissue","Organ"],answer:1,explanation:"All living organisms are made of one or more cells."},
    {id:"science-24",question:"Which gas do plants absorb from the air during photosynthesis?",options:["Oxygen","Carbon dioxide","Hydrogen","Nitrogen"],answer:1,explanation:"Plants take in carbon dioxide and use its carbon to build sugars."},
    {id:"science-25",question:"Which of these is a renewable energy source?",options:["Coal","Petrol","Solar energy","Natural gas"],answer:2,explanation:"Sunlight is naturally replenished and can be used to generate electricity."},
    {id:"science-26",question:"What is the centre of an atom called?",options:["Electron cloud","Nucleus","Shell","Molecule"],answer:1,explanation:"The nucleus contains protons and neutrons."},
    {id:"science-27",question:"Which sense organ detects sound?",options:["Eye","Ear","Nose","Tongue"],answer:1,explanation:"The ear receives sound vibrations and helps the brain interpret them."},
    {id:"science-28",question:"Which disease is caused by a deficiency of vitamin C?",options:["Rickets","Scurvy","Goitre","Night blindness"],answer:1,explanation:"A lack of vitamin C can cause scurvy, which affects connective tissue and healing."},
    {id:"science-29",question:"Which is the largest organ of the human body?",options:["Heart","Liver","Skin","Lung"],answer:2,explanation:"The skin covers and protects the body and is its largest organ."},
    {id:"science-30",question:"What is the natural satellite of Earth?",options:["Mars","The Moon","The Sun","Venus"],answer:1,explanation:"The Moon is Earth's natural satellite."},
    {id:"science-31",question:"Which material is attracted strongly by a common magnet?",options:["Iron","Glass","Paper","Aluminium foil"],answer:0,explanation:"Iron is a ferromagnetic material and is attracted by magnets."},
    {id:"science-32",question:"What is the process by which liquid changes into solid?",options:["Melting","Freezing","Evaporation","Sublimation"],answer:1,explanation:"Freezing changes a liquid into a solid as it loses heat."},
    {id:"science-33",question:"Which organism breaks down dead plants and animals?",options:["Producer","Decomposer","Herbivore","Pollinator"],answer:1,explanation:"Decomposers such as fungi and bacteria recycle nutrients from dead matter."},
    {id:"science-34",question:"Which planet is the largest in our solar system?",options:["Earth","Saturn","Jupiter","Neptune"],answer:2,explanation:"Jupiter is the largest planet in the solar system."},
    {id:"science-35",question:"Which part of a flower develops into a fruit after fertilisation?",options:["Petal","Ovary","Sepal","Anther"],answer:1,explanation:"The ovary develops into the fruit, while ovules develop into seeds."},
  ],
  english: [
    {id:"english-01",question:"What is the plural of 'child'?",options:["Childs","Childes","Children","Childrens"],answer:2,explanation:"The correct plural form of child is children."},
    {id:"english-02",question:"Which word is a noun?",options:["Quickly","Beautiful","Teacher","Run"],answer:2,explanation:"Teacher names a person, so it is a noun."},
    {id:"english-03",question:"Choose the correct sentence.",options:["She go to school.","She goes to school.","She going school.","She gone school."],answer:1,explanation:"In the simple present, use goes with she, he or it."},
    {id:"english-04",question:"Which word is an adjective?",options:["Happily","Bright","Swim","Yesterday"],answer:1,explanation:"Bright describes a quality, so it is an adjective."},
    {id:"english-05",question:"Choose the past tense of 'write'.",options:["Writed","Written","Wrote","Writing"],answer:2,explanation:"The simple past tense of write is wrote."},
    {id:"english-06",question:"Which punctuation mark ends a question?",options:["Full stop","Comma","Question mark","Colon"],answer:2,explanation:"A question mark (?) is used at the end of a direct question."},
    {id:"english-07",question:"Choose the correct article: '___ apple a day'.",options:["A","An","The only","No article"],answer:1,explanation:"Apple begins with a vowel sound, so use an."},
    {id:"english-08",question:"Which word is a verb?",options:["Happiness","Jump","Blue","Careful"],answer:1,explanation:"Jump describes an action, so it is a verb."},
    {id:"english-09",question:"What is the opposite of 'generous'?",options:["Kind","Selfish","Helpful","Friendly"],answer:1,explanation:"Selfish is an antonym of generous."},
    {id:"english-10",question:"Choose the correctly spelled word.",options:["Enviroment","Environment","Environmant","Envirnoment"],answer:1,explanation:"The correct spelling is environment."},
    {id:"english-11",question:"Which pronoun can replace 'Riya and I'?",options:["He","They","We","She"],answer:2,explanation:"Riya and I together are referred to as we."},
    {id:"english-12",question:"Choose the correct word: 'There are ___ books on the table.'",options:["Much","Many","Any much","A little"],answer:1,explanation:"Many is used with countable plural nouns such as books."},
    {id:"english-13",question:"What is the comparative form of 'good'?",options:["Gooder","More good","Best","Better"],answer:3,explanation:"Good has the irregular comparative form better."},
    {id:"english-14",question:"Which sentence is in the future tense?",options:["I walked home.","I walk home.","I will walk home.","I am walking home."],answer:2,explanation:"Will walk expresses a future action."},
    {id:"english-15",question:"What is a synonym of 'begin'?",options:["Finish","Start","Stop","Close"],answer:1,explanation:"Start and begin have similar meanings."},
    {id:"english-16",question:"Choose the correct preposition: 'The cat is ___ the table.'",options:["Under","Quickly","Because","Blue"],answer:0,explanation:"Under describes the cat's position in relation to the table."},
    {id:"english-17",question:"Which sentence uses the apostrophe correctly?",options:["The dogs tail wagged.","The dog's tail wagged.","The dogs' tail wagged. (one dog)","The dog tail's wagged."],answer:1,explanation:"Dog's shows that the tail belongs to one dog."},
    {id:"english-18",question:"What is the main idea of a paragraph?",options:["The longest word","The central point","The last punctuation mark","The page number"],answer:1,explanation:"The main idea is the central point the paragraph communicates."},
    {id:"english-19",question:"Choose the correct form: 'They ___ playing cricket.'",options:["Is","Am","Are","Be"],answer:2,explanation:"Use are with the plural subject they."},
    {id:"english-20",question:"Which word is an adverb?",options:["Slowly","Slow","Slowness","Slower"],answer:0,explanation:"Slowly describes how an action is done."},
    {id:"english-21",question:"What is the plural of 'mouse'?",options:["Mouses","Mice","Mousees","Mices"],answer:1,explanation:"The irregular plural of mouse is mice."},
    {id:"english-22",question:"Choose the correct conjunction: 'I was tired, ___ I finished my homework.'",options:["But","Because","Or","Unless"],answer:0,explanation:"But joins two contrasting ideas."},
    {id:"english-23",question:"Which is a complete sentence?",options:["Because it was raining","Running across the field","The little bird sang.","After the long journey"],answer:2,explanation:"The little bird sang has a subject and a complete predicate."},
    {id:"english-24",question:"What does the prefix 're-' usually mean?",options:["Not","Before","Again","Between"],answer:2,explanation:"Re- often means again, as in rewrite or replay."},
    {id:"english-25",question:"Choose the correct homophone: 'I can ___ the music.'",options:["Here","Hear","Hair","Heir"],answer:1,explanation:"Hear means to perceive sound."},
    {id:"english-26",question:"Which is a proper noun?",options:["City","River","Mysuru","School"],answer:2,explanation:"Mysuru is the specific name of a city, so it is a proper noun."},
    {id:"english-27",question:"Choose the correct sentence.",options:["Each of the boys have a pen.","Each of the boys has a pen.","Each boys has a pen.","Each of boys have pen."],answer:1,explanation:"Each is singular, so it takes the singular verb has."},
    {id:"english-28",question:"What is the antonym of 'ancient'?",options:["Old","Historic","Modern","Traditional"],answer:2,explanation:"Modern means recent or current and is the opposite of ancient."},
    {id:"english-29",question:"Which punctuation mark separates items in a list?",options:["Comma","Apostrophe","Question mark","Hyphen"],answer:0,explanation:"Commas separate items in a list."},
    {id:"english-30",question:"Choose the correct passive sentence for 'The boy kicked the ball.'",options:["The ball kicked the boy.","The ball was kicked by the boy.","The boy was kicked by the ball.","The ball is kicking."],answer:1,explanation:"In the passive voice, the object becomes the subject: The ball was kicked by the boy."},
    {id:"english-31",question:"Which word contains a silent letter?",options:["Cat","Knife","Open","Sun"],answer:1,explanation:"The k in knife is silent."},
    {id:"english-32",question:"What is the correct contraction of 'do not'?",options:["Dont","Do'nt","Don't","Doesn't"],answer:2,explanation:"Do not is contracted as don't."},
    {id:"english-33",question:"Which sentence is an example of a simile?",options:["The wind whispered.","Her smile was like sunshine.","Time is a thief.","The stars danced."],answer:1,explanation:"A simile compares two things using like or as."},
    {id:"english-34",question:"Choose the correct word: 'Your/You're welcome.'",options:["Your","You're","Youre","Yours'"],answer:1,explanation:"You're is short for you are, which fits the expression."},
    {id:"english-35",question:"What is the subject in 'The children played outside.'?",options:["Played","Outside","The children","The children played"],answer:2,explanation:"The children is the subject because it tells who performed the action."},
  ],
};

export function drawQuizRound(subject: QuizSubject, previouslySeen: string[], size = 10) {
  const pool = QUIZ_BANK[subject];
  const seen = new Set(previouslySeen);
  const fresh = pool.filter((item) => !seen.has(item.id));
  const shuffledFresh = [...fresh];
  for (let index = shuffledFresh.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffledFresh[index], shuffledFresh[swap]] = [shuffledFresh[swap], shuffledFresh[index]];
  }
  const first = shuffledFresh.slice(0, Math.min(size, pool.length));
  const needed = Math.max(0, Math.min(size, pool.length) - first.length);
  const firstIds = new Set(first.map((item) => item.id));
  const repeatPool = pool.filter((item) => !firstIds.has(item.id));
  for (let index = repeatPool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [repeatPool[index], repeatPool[swap]] = [repeatPool[swap], repeatPool[index]];
  }
  const questions = [...first, ...repeatPool.slice(0, needed)];
  const nextSeen = fresh.length >= size
    ? [...previouslySeen, ...questions.map((item) => item.id)]
    : pool.map((item) => item.id);
  return { questions, seenIds: nextSeen };
}
