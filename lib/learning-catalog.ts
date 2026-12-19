export type LearningResource = {
  title: string;
  url: string;
  kind: "pdf" | "link";
};

export type LearningLesson = {
  id: string;
  title: string;
  durationMinutes: number;
  difficulty: string;
  objectives: string[];
  sections: { heading: string; body: string; example?: string }[];
  keyPoints: string[];
  summary: string;
  relatedTopics: string[];
  resources: LearningResource[];
};

export type LearningModule = {
  id: string;
  title: string;
  description: string;
  lessons: LearningLesson[];
};

export type LearningCourse = {
  id: string;
  subject: string;
  title: string;
  description: string;
  difficulty: string;
  source: "starter" | "published";
  instructor: string | null;
  resources: LearningResource[];
  modules: LearningModule[];
};

type LessonSeed = { id: string; title: string; summary: string; example: string };
type ModuleSeed = { title: string; description: string; lessons: LessonSeed[] };
type CourseSeed = { id: string; subject: string; title: string; description: string; modules: ModuleSeed[] };

const starterSeeds: CourseSeed[] = [
  {
    id: "starter-mathematics", subject: "math", title: "Mathematics",
    description: "A starter path through numbers, algebra, geometry and data. This introductory course is independent of any official syllabus.",
    modules: [
      { title: "Number Systems and Fractions", description: "Build number sense and compare parts of a whole.", lessons: [
        { id: "math", title: "Understanding Fractions", summary: "A fraction names equal parts of a whole. The numerator counts the parts being considered, and the denominator tells how many equal parts make the whole.", example: "If a pizza is cut into 4 equal slices and you eat 1, you ate 1/4. If you eat 3 slices, you ate 3/4." },
        { id: "math-number-types", title: "Types of Numbers", summary: "Numbers can be grouped by their properties. Whole numbers include zero and positive counting numbers; integers also include negatives; rational numbers can be written as a ratio of integers.", example: "−3 is an integer, 0 is a whole number, and 3/5 is rational. The groups overlap: every whole number is also an integer." },
        { id: "math-equivalent-fractions", title: "Equivalent Fractions", summary: "Equivalent fractions name the same amount with different numerators and denominators. Multiplying or dividing both by the same non-zero number preserves the value.", example: "1/2 and 2/4 are equivalent because the numerator and denominator of 1/2 were both multiplied by 2." },
        { id: "math-compare-fractions", title: "Comparing Fractions", summary: "To compare fractions, rewrite them with a common denominator or use a number line. For positive fractions with the same denominator, the larger numerator represents the larger amount.", example: "3/8 is greater than 1/8. To compare 1/2 and 3/8, rewrite 1/2 as 4/8, so 1/2 is greater." },
      ] },
      { title: "Algebra", description: "Use symbols to describe patterns and solve simple relationships.", lessons: [
        { id: "math-intro-algebra", title: "Introduction to Algebra", summary: "Algebra uses letters and symbols to represent numbers and relationships. It lets us describe a rule even when a value is not yet known.", example: "If a notebook costs p rupees, the cost of 3 notebooks is 3p rupees." },
        { id: "math-variables-constants", title: "Variables and Constants", summary: "A variable is a symbol whose value can change or is unknown. A constant has a fixed value in the expression being studied.", example: "In 4x + 7, x is the variable, 4 is its coefficient, and 7 is a constant term." },
        { id: "math-expressions", title: "Algebraic Expressions", summary: "An expression combines numbers, variables and operations without stating that two sides are equal. Like terms have the same variable part and can be combined.", example: "3x + 2x simplifies to 5x. The term 4y cannot be combined with x terms because the variable parts differ." },
        { id: "math-linear-equations", title: "Linear Equations", summary: "A linear equation states that two expressions are equal and the variable has power one. The same operation must be applied to both sides to keep the equality balanced.", example: "For x + 5 = 12, subtract 5 from both sides to get x = 7." },
      ] },
      { title: "Geometry", description: "Describe shapes, angles and spatial relationships.", lessons: [
        { id: "math-shapes", title: "Basic Geometric Shapes", summary: "Shapes are described by properties such as sides, vertices and curved boundaries. A polygon is a closed, straight-sided shape.", example: "A triangle has 3 sides and 3 vertices; a rectangle has 4 sides and 4 right angles." },
        { id: "math-angles-lines", title: "Angles and Lines", summary: "An angle measures the turn between two rays sharing an endpoint. Perpendicular lines meet at a right angle, while parallel lines remain the same distance apart.", example: "A quarter-turn is 90 degrees. A straight angle is 180 degrees." },
        { id: "math-triangles", title: "Triangles", summary: "A triangle is a three-sided polygon. Triangles can be classified by side lengths or by their angles, and their interior angles add to 180 degrees.", example: "If two angles are 60° and 70°, the third is 180° − 60° − 70° = 50°." },
        { id: "math-circles", title: "Circles", summary: "A circle is the set of points a fixed distance from its centre. The radius runs from the centre to the edge; the diameter passes through the centre and is twice the radius.", example: "A circle with radius 4 cm has a diameter of 8 cm." },
      ] },
      { title: "Data Handling", description: "Organize information and describe what it shows.", lessons: [
        { id: "math-data", title: "Introduction to Data", summary: "Data are observations or measurements collected to answer a question. A clear table helps organize values before comparing them.", example: "A class can record each learner's preferred fruit, then count the choices to see which was most common." },
        { id: "math-mean-median-mode", title: "Mean, Median and Mode", summary: "The mean is the total divided by the count, the median is the middle value after sorting, and the mode is the most frequent value.", example: "For 2, 3, 3, 8, the mean is 4, the median is 3, and the mode is 3." },
        { id: "math-bar-graphs", title: "Bar Graphs", summary: "A bar graph compares categories using bars with a common scale. Labels, equal intervals and a zero baseline make the comparison easier to read.", example: "If 6 learners choose apples and 3 choose mangoes, the apple bar should be twice as long on the same scale." },
        { id: "math-probability", title: "Probability Basics", summary: "Probability describes how likely an outcome is, from impossible to certain. For equally likely outcomes, it is favorable outcomes divided by all possible outcomes.", example: "A fair coin has one head outcome among two equally likely outcomes, so the probability of heads is 1/2." },
      ] },
    ],
  },
  {
    id: "starter-science", subject: "science", title: "Science",
    description: "Explore matter, living systems, motion and energy through introductory lessons. This starter path is not an official syllabus.",
    modules: [
      { title: "Matter and Materials", description: "Describe materials and how they change.", lessons: [
        { id: "science-states-matter", title: "States of Matter", summary: "Matter has mass and takes up space. In solids, particles stay close in fixed positions; in liquids, they move past one another; in gases, they spread out to fill available space.", example: "Ice, liquid water and water vapour are the same substance in different physical states." },
        { id: "science-properties-matter", title: "Properties of Solids, Liquids and Gases", summary: "A solid keeps its shape and volume, a liquid keeps its volume but takes the shape of its container, and a gas changes both shape and volume to fit its container.", example: "Pouring water changes its shape, but the amount of water remains the same." },
        { id: "science-changes-state", title: "Changes of State", summary: "Heating or cooling can change a material's state. Melting changes solid to liquid, evaporation changes liquid to gas, and condensation changes gas to liquid.", example: "Water droplets on the outside of a cold glass form when water vapour in air condenses." },
      ] },
      { title: "Living Systems", description: "Learn how cells and body systems support life.", lessons: [
        { id: "science-cells", title: "Cells", summary: "Cells are the basic structural and functional units of living organisms. Some organisms consist of one cell; plants and animals are made of many specialized cells.", example: "A single-celled bacterium carries out life processes within one cell." },
        { id: "science-plant-animal-cells", title: "Plant and Animal Cells", summary: "Plant and animal cells share parts such as a cell membrane, cytoplasm and nucleus. Plant cells also have a cell wall and usually chloroplasts for photosynthesis.", example: "The cell wall helps a plant cell keep a firm shape, while the cell membrane controls what enters and leaves." },
        { id: "science-body-systems", title: "Human Body Systems", summary: "Organs work together in body systems. The respiratory system brings oxygen into the body, while the circulatory system transports oxygen and nutrients around it.", example: "During exercise, breathing and heart rate increase to support working muscles." },
      ] },
      { title: "Force and Motion", description: "Connect pushes and pulls with changes in movement.", lessons: [
        { id: "science-forces", title: "Types of Forces", summary: "A force is a push or pull that can change an object's motion or shape. Contact forces need touching; gravity and magnetism can act at a distance.", example: "Friction is a contact force that opposes sliding, while Earth's gravity pulls objects toward its centre." },
        { id: "science-speed-velocity", title: "Speed and Velocity", summary: "Speed is distance travelled per unit time. Velocity includes both speed and direction, so it changes if either the speed or direction changes.", example: "A learner walking 100 metres in 50 seconds has an average speed of 2 metres per second." },
        { id: "science-laws-motion", title: "Laws of Motion", summary: "Newton's laws describe how forces affect motion: motion stays unchanged without a net force, net force changes momentum, and interacting objects exert equal and opposite forces on each other.", example: "When you push a wall, the wall pushes back on you with an equal force in the opposite direction." },
      ] },
      { title: "Energy", description: "Recognize energy forms and how energy moves or changes.", lessons: [
        { id: "science-energy-forms", title: "Forms of Energy", summary: "Energy appears in forms such as kinetic, potential, thermal, chemical, electrical, light and sound energy. Energy can be transferred or transformed.", example: "A raised book has gravitational potential energy that changes to kinetic energy as it falls." },
        { id: "science-heat-light", title: "Heat and Light", summary: "Thermal energy moves from warmer places to cooler places. Light travels from a source and can be reflected, absorbed or transmitted by materials.", example: "A dark surface absorbs more light than a shiny mirror, which reflects much of the light." },
        { id: "science-energy-transformation", title: "Energy Transformation", summary: "Energy transformations change energy from one form to another while the total energy is conserved in a closed system.", example: "A lamp transforms electrical energy mainly into light and thermal energy." },
      ] },
    ],
  },
  {
    id: "starter-english", subject: "english", title: "English",
    description: "Build language skills in grammar, vocabulary, reading and writing. This starter path is independent of any official syllabus.",
    modules: [
      { title: "Grammar", description: "Recognize how words and sentences work together.", lessons: [
        { id: "english-parts-of-speech", title: "Parts of Speech", summary: "Words play different roles in a sentence. Nouns name people or things, verbs express actions or states, adjectives describe nouns, and adverbs often modify verbs or adjectives.", example: "In “The curious learner reads carefully,” learner is a noun, curious is an adjective, reads is a verb, and carefully is an adverb." },
        { id: "english-tenses", title: "Tenses", summary: "Verb tense locates an action in time. Simple present often describes habits, simple past describes completed past actions, and simple future can use will for later actions.", example: "I study every day. I studied yesterday. I will study tomorrow." },
        { id: "english-sentence-structure", title: "Sentence Structure", summary: "A complete sentence expresses a complete thought and usually contains a subject and a predicate. Word order helps readers understand who did what.", example: "“The small bird built a nest” has the subject the small bird and the predicate built a nest." },
        { id: "english-subject-verb", title: "Subject-Verb Agreement", summary: "The verb form should agree with its subject in number and person. A singular third-person subject usually takes an -s ending in the simple present.", example: "“She writes” agrees; “They write” uses the plural subject form." },
      ] },
      { title: "Vocabulary", description: "Choose words precisely and notice how words are formed.", lessons: [
        { id: "english-synonyms-antonyms", title: "Synonyms and Antonyms", summary: "Synonyms have similar meanings, while antonyms have opposite meanings. The best choice depends on context because words rarely match in every situation.", example: "Quick and rapid are synonyms in “a quick response”; slow is an antonym of quick." },
        { id: "english-word-formation", title: "Word Formation", summary: "Prefixes and suffixes can change a word's meaning or grammatical role. A root carries the core meaning that the added parts modify.", example: "Adding un- to kind forms unkind; adding -ness to kind forms the noun kindness." },
        { id: "english-confused-words", title: "Commonly Confused Words", summary: "Some words sound alike or look similar but have different meanings. Checking the sentence meaning helps select the correct word.", example: "Their shows possession, there refers to a place, and they're means they are." },
      ] },
      { title: "Reading", description: "Find the central idea and support it with evidence.", lessons: [
        { id: "english-reading-comprehension", title: "Reading Comprehension", summary: "Comprehension means building meaning from a text. Readers combine details from the passage with careful reasoning, then check answers against the text.", example: "For a question asking why a character left, find the sentence that gives the reason instead of guessing from the title." },
        { id: "english-main-ideas", title: "Identifying Main Ideas", summary: "The main idea is the central point a paragraph or passage develops. Supporting details explain, illustrate or provide evidence for it.", example: "If several sentences describe how roots take in water and hold a plant, the main idea may be the roles of roots." },
        { id: "english-inference", title: "Inference and Interpretation", summary: "An inference is a conclusion supported by clues in a text and what the reader already knows. Strong interpretations point to evidence rather than relying only on opinion.", example: "If a character carries an umbrella and shakes off rain, you can infer it is raining even if the text never says so directly." },
      ] },
      { title: "Writing", description: "Plan, organize and revise clear written work.", lessons: [
        { id: "english-paragraph-writing", title: "Paragraph Writing", summary: "A focused paragraph develops one main idea. A topic sentence introduces it, supporting sentences add detail, and a closing sentence rounds off the thought.", example: "For a paragraph about reading, give one reason, add a specific example, and connect the example back to the main point." },
        { id: "english-essay-writing", title: "Essay Writing", summary: "An essay organizes ideas around a purpose. A useful process is to understand the prompt, plan a main claim, support it with ordered paragraphs and revise for clarity.", example: "For an essay about a school garden, group ideas into benefits, care needed and a closing recommendation." },
        { id: "english-formal-informal-letters", title: "Formal and Informal Letters", summary: "A formal letter uses a respectful tone and clear purpose for an institution or unfamiliar recipient. An informal letter can use a warmer, more personal voice for someone you know.", example: "A request to a school principal should state its purpose clearly and close politely; a note to a friend can use a conversational greeting." },
      ] },
    ],
  },
];

function makeLesson(subject: string, moduleTitle: string, seed: LessonSeed): LearningLesson {
  const relatedTopics = [moduleTitle, subject].filter((item) => item.toLowerCase() !== seed.title.toLowerCase());
  return {
    id: seed.id,
    title: seed.title,
    durationMinutes: 5,
    difficulty: "Beginner",
    objectives: [`Explain the central idea of ${seed.title.toLowerCase()}.`, "Apply the idea to a simple example."],
    sections: [
      { heading: "Understand the idea", body: seed.summary },
      { heading: "Example", body: seed.example },
    ],
    keyPoints: [seed.summary, seed.example],
    summary: seed.summary,
    relatedTopics,
    resources: [],
  };
}

export const STARTER_COURSES: LearningCourse[] = starterSeeds.map((course) => ({
  id: course.id,
  subject: course.subject,
  title: course.title,
  description: course.description,
  difficulty: "Beginner",
  source: "starter",
  instructor: null,
  resources: [],
  modules: course.modules.map((courseModule, moduleIndex) => ({
    id: `${course.id}-module-${moduleIndex + 1}`,
    title: courseModule.title,
    description: courseModule.description,
    lessons: courseModule.lessons.map((lesson) => makeLesson(course.title, courseModule.title, lesson)),
  })),
}));

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function resourcesFrom(value: unknown): LearningResource[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw): LearningResource[] => {
    const item = record(raw);
    if (!item) return [];
    const url = text(item.url ?? item.href);
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return [];
      const isPdf = parsed.pathname.toLowerCase().endsWith(".pdf") || item.mimeType === "application/pdf" || item.contentType === "application/pdf";
      return [{ title: text(item.title ?? item.name, isPdf ? "PDF study material" : "Study resource"), url, kind: isPdf ? "pdf" : "link" }];
    } catch {
      return [];
    }
  });
}

function publishedModules(value: unknown, subject: string): LearningModule[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((rawModule, moduleIndex): LearningModule[] => {
    const courseModule = record(rawModule);
    if (!courseModule || !Array.isArray(courseModule.lessons)) return [];
    const lessons = courseModule.lessons.flatMap((rawLesson, lessonIndex): LearningLesson[] => {
      const lesson = record(rawLesson);
      if (!lesson) return [];
      const title = text(lesson.title);
      if (!title) return [];
      const id = text(lesson.id, `published-lesson-${moduleIndex + 1}-${lessonIndex + 1}`);
      const explanation = text(lesson.explanation ?? lesson.content ?? lesson.summary, `Explore the key ideas in ${title}.`);
      const points = Array.isArray(lesson.points) ? lesson.points.filter((point): point is string => typeof point === "string") : [];
      const sectionRows = Array.isArray(lesson.sections) ? lesson.sections.flatMap((rawSection): LearningLesson["sections"] => {
        const section = record(rawSection);
        return section ? [{ heading: text(section.heading, "Lesson notes"), body: text(section.body, explanation), ...(typeof section.example === "string" ? { example: section.example } : {}) }] : [];
      }) : [{ heading: "Lesson notes", body: explanation }];
      return [{
        id,
        title,
        durationMinutes: typeof lesson.durationMinutes === "number" && lesson.durationMinutes > 0 ? lesson.durationMinutes : 5,
        difficulty: text(lesson.difficulty, "Beginner"),
        objectives: Array.isArray(lesson.objectives) ? lesson.objectives.filter((item): item is string => typeof item === "string") : [`Understand the main ideas in ${title}.`],
        sections: sectionRows,
        keyPoints: points.length ? points : sectionRows.map((section) => section.body),
        summary: text(lesson.summary, explanation),
        relatedTopics: Array.isArray(lesson.relatedTopics) ? lesson.relatedTopics.filter((item): item is string => typeof item === "string") : [],
        resources: resourcesFrom(lesson.resources),
      }];
    });
    if (!lessons.length) return [];
    return [{ id: text(courseModule.id, `published-module-${moduleIndex + 1}`), title: text(courseModule.title, `Module ${moduleIndex + 1}`), description: text(courseModule.description, `Lessons in ${text(courseModule.title, subject)}.`), lessons }];
  });
}

export function normalizePublishedCourse(value: unknown): LearningCourse | null {
  const source = record(value);
  if (!source) return null;
  const id = text(source.id);
  const title = text(source.title);
  if (!id || !title) return null;
  const subject = text(source.subject, "general");
  const modules = publishedModules(source.modules, subject);
  if (modules.length) {
    return {
      id, subject, title,
      description: text(source.description ?? source.subtitle, "A course published to the EduBridge student library."),
      difficulty: text(source.difficulty, "Beginner"),
      source: "published",
      instructor: text(source.instructor ?? source.instructorName) || null,
      resources: resourcesFrom(source.resources),
      modules,
    };
  }

  const topic = text(source.topic, title);
  const explanation = text(source.explanation, text(source.subtitle, `Introduction to ${topic}.`));
  const points = Array.isArray(source.points) ? source.points.filter((point): point is string => typeof point === "string") : [];
  const lesson: LearningLesson = {
    id,
    title: topic,
    durationMinutes: typeof source.durationMinutes === "number" && source.durationMinutes > 0 ? source.durationMinutes : 5,
    difficulty: text(source.difficulty, "Beginner"),
    objectives: [`Understand the main ideas in ${topic}.`],
    sections: [{ heading: "Lesson notes", body: explanation }],
    keyPoints: points.length ? points : [explanation],
    summary: explanation,
    relatedTopics: [],
    resources: resourcesFrom(source.resources),
  };
  return {
    id, subject, title,
    description: text(source.description ?? source.subtitle, "A course published to the EduBridge student library."),
    difficulty: text(source.difficulty, "Beginner"),
    source: "published",
    instructor: text(source.instructor ?? source.instructorName) || null,
    resources: resourcesFrom(source.resources),
    modules: [{ id: `${id}-module`, title: text(source.moduleTitle, "Course lessons"), description: text(source.moduleDescription, "Published course content."), lessons: [lesson] }],
  };
}

export function lessonsInCourse(course: LearningCourse): LearningLesson[] {
  return course.modules.flatMap((module) => module.lessons);
}
