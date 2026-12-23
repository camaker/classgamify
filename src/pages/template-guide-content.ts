import type { ActivityTemplateType } from '@/activities/types';

/**
 * English-only teacher guides for individual game templates, rendered by
 * `/templates/$template`. Guide copy must describe what the real student
 * runner and teacher workspace do today. URLs live in template-guide-paths.ts
 * so pages that only link to guides do not bundle this copy.
 */
export type TemplateDetailGuideType = Exclude<
  ActivityTemplateType,
  'quiz' | 'matching-pairs'
>;

export type TemplateGuideExampleShape = 'groups' | 'pairs' | 'questions';

export type TemplateGuideFaq = {
  answer: string;
  question: string;
};

export type TemplateDetailGuide = {
  breadcrumbLabel: string;
  createLabel: string;
  description: string;
  exampleCaption: string;
  /** Overrides the example table headers implied by exampleShape. */
  exampleColumnLabels?: readonly [string, string];
  exampleShape: TemplateGuideExampleShape;
  faqs: TemplateGuideFaq[];
  h1: string;
  intro: string;
  seoTitle: string;
  studentSteps: string[];
  /** Optional pointer to a page that carries the ranking weight for this topic. */
  supportLink?: { href: string; label: string; lead: string };
  /** Extra ready-to-copy sets, written in the format the page editor accepts. */
  sampleSets?: {
    intro: string;
    sets: { rows: string; title: string }[];
    title: string;
  };
  /** Numbered teacher steps for making the activity from scratch. */
  makeSteps?: { steps: string[]; title: string };
  teacherTips: string[];
  type: TemplateDetailGuideType;
  useCases: { detail: string; title: string }[];
};

const TEMPLATE_DETAIL_GUIDES: Record<
  TemplateDetailGuideType,
  TemplateDetailGuide
> = {
  'match-up': {
    type: 'match-up',
    breadcrumbLabel: 'Match up',
    seoTitle: 'Word Matching Game Template for Vocabulary',
    description:
      'An editable word matching game template for teachers: students pick the right meaning, category, or translation for each term. See a real example and share it as a student link.',
    h1: 'Word matching game template for terms, meanings, and translations',
    intro:
      'Match up turns a list of pairs into a quick matching quiz. Each term appears with the answers from your whole pair list, and students choose the one that belongs to it. Use it after a vocabulary lesson, as homework, or as a warm-up before a test.',
    exampleShape: 'pairs',
    exampleCaption: 'Example match up pairs from the food-words starter',
    studentSteps: [
      'Students open your assignment link in a browser and type their name if you collect names.',
      'For each term, they choose the matching answer from the choices built from your pair list.',
      'They submit when they finish. If any term is still unanswered, they are asked to confirm first. The attempt then appears in your results.',
    ],
    useCases: [
      {
        title: 'Vocabulary and definitions',
        detail:
          'Pair each new word with a short meaning. Because the wrong choices come from the same list, students have to tell similar words apart.',
      },
      {
        title: 'Translations',
        detail:
          'Put the target-language word on the left and the home-language word on the right for a quick language check.',
      },
      {
        title: 'Cause and effect',
        detail:
          'Match an event to its result, a country to its capital, or a formula to what it calculates.',
      },
    ],
    teacherTips: [
      'Keep every answer distinct. Two answers that both fit make the item unfair.',
      'Six to ten pairs is enough for a five-minute check.',
      'After saving, you can copy the same pairs into a line match or matching pairs activity.',
    ],
    faqs: [
      {
        question: 'Is the match up template free to use?',
        answer:
          'Yes. You can open the editable example, replace the pairs, and publish a student link on the free plan.',
      },
      {
        question: 'How is match up different from matching pairs?',
        answer:
          'Match up asks students to pick the right answer for each term from a list of choices. Matching pairs shows two columns of cards and students connect a card on the left with its partner on the right.',
      },
      {
        question: 'Can I see which pairs students got wrong?',
        answer:
          'Yes. The assignment results show each submitted attempt with item-level answers, so you can see which pairs the class mixed up.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'Can I use my own content?',
        answer:
          'Yes. Every template opens with an editable example. Replace it with your own words, questions, pairs, or groups for any subject or grade.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
    ],
    createLabel: 'Create a match up activity',
  },
  'line-match': {
    type: 'line-match',
    breadcrumbLabel: 'Line match',
    seoTitle: 'Line Matching Worksheet Template for Teachers',
    description:
      'Make an interactive line matching worksheet: students connect each prompt on the left to its match on the right. Edit a real example and share it with a link.',
    h1: 'Line matching worksheet students complete online',
    intro:
      'Line match works like the "draw a line" exercise on a paper worksheet, but students complete it in the browser and you get the score. Prompts sit in the left column, answers in the right column, and students connect them one at a time.',
    exampleShape: 'pairs',
    exampleCaption: 'Example line match prompts and answers',
    studentSteps: [
      'Students open the assignment link and type their name if you collect names.',
      'They select a prompt on the left, then select its match on the right.',
      'They submit when they finish, and you see the attempt in your results. Prompts left unconnected count as unanswered.',
    ],
    useCases: [
      {
        title: 'Worksheet follow-up',
        detail:
          'Use the same pairs you taught in class as a familiar worksheet-style exercise for homework.',
      },
      {
        title: 'Terms and definitions',
        detail:
          'Connect science or history terms to short definitions, or words to example sentences.',
      },
      {
        title: 'Pictures you describe in words',
        detail:
          'Match a description to its name, such as "a red or green fruit" to "apple".',
      },
    ],
    teacherTips: [
      'Keep the left-side prompts short so both columns stay readable on a phone.',
      'Use one relationship per activity, for example only word to meaning.',
      'Each assignment can also be printed as a worksheet for students working offline.',
    ],
    faqs: [
      {
        question: 'Can students do line matching on a tablet or phone?',
        answer:
          'Yes. Students select a prompt and then its match, so it works with a mouse or a touch screen.',
      },
      {
        question: 'Can I reuse my pairs in another game?',
        answer:
          'Yes. Line match uses the same pair list as match up and matching pairs, so after saving you can copy the pairs into either of those formats.',
      },
      {
        question: 'Is the line match template free to use?',
        answer:
          'Yes. The free plan includes every template, with limits on saved activities and open assignment links. Open the editable example, replace it with your own content, and publish a student link.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
      {
        question: 'Can I print it for students without devices?',
        answer:
          'Yes. Each assignment can be printed as a worksheet for students who work on paper.',
      },
    ],
    supportLink: {
      href: '/worksheets',
      label: 'matching worksheet generator',
      lead: 'Need the full workflow, from word pairs to a printable or online worksheet? See the',
    },
    createLabel: 'Create a line matching worksheet',
  },
  'group-sort': {
    type: 'group-sort',
    breadcrumbLabel: 'Group sort',
    seoTitle: 'Group Sort Game Maker: Free Sorting Activity for Class',
    description:
      'Make a group sort game: type your groups and items, play it on this page, then share a student link. Free to try, with ready-made class examples to copy.',
    h1: 'Group sort game maker for your class',
    intro:
      'A group sort is a classroom game where students put each word or item into the category where it belongs. You name the groups and list the items, and the page mixes them into one board to sort. It shows whether students understand the idea behind a category, not just a single answer.',
    exampleShape: 'groups',
    exampleCaption: 'Example groups and items from the food-words starter',
    studentSteps: [
      'Students open the assignment link and type their name if you collect names.',
      'They tap an item, then tap the group it belongs to.',
      'They submit when they finish, and you can review which items landed in the wrong group.',
    ],
    makeSteps: {
      title: 'How to make a group sort game',
      steps: [
        'Name two to four groups, such as noun, verb, and adjective.',
        'In the box beside the game, write one group per line: the group name, a vertical bar, then its items separated by commas.',
        'Select "Play with my rows" and sort the board yourself to check that every item fits only one group.',
        'Open the editor, add the same groups, and save the activity with a free teacher account.',
        'Publish the student link, or print the assignment for students who work on paper.',
      ],
    },
    sampleSets: {
      title: 'Group sort examples you can copy',
      intro:
        'Copy a set, paste it into the box beside the game at the top of this page, and select "Play with my rows".',
      sets: [
        {
          title: 'Grammar: parts of speech',
          rows: 'Noun | teacher, river, pencil, music\nVerb | carry, listen, build, whisper\nAdjective | tall, noisy, gentle, empty',
        },
        {
          title: 'Science: states of matter',
          rows: 'Solid | ice, wood, brick, coin\nLiquid | milk, rain, juice, vinegar\nGas | steam, oxygen, helium',
        },
        {
          title: 'Science: animal groups',
          rows: 'Mammal | dolphin, bat, horse\nBird | penguin, eagle, ostrich\nReptile | lizard, turtle, crocodile',
        },
        {
          title: 'Math: odd and even numbers',
          rows: 'Odd | 7, 13, 21, 35\nEven | 4, 18, 26, 50',
        },
      ],
    },
    useCases: [
      {
        title: 'Science categories',
        detail:
          'Sort materials into solid, liquid, and gas, or animals into mammals, birds, and reptiles.',
      },
      {
        title: 'Grammar families',
        detail:
          'Sort words into nouns, verbs, and adjectives, or verbs by tense.',
      },
      {
        title: 'Small-group discussion',
        detail:
          'Project the activity and let groups argue for each placement before anyone submits.',
      },
    ],
    teacherTips: [
      'Two to four groups keep the board clear.',
      'Include one or two items that need a moment of thought, then discuss them afterwards.',
      'Ask students to explain one placement aloud after they submit.',
    ],
    faqs: [
      {
        question: 'What is a group sort game?',
        answer:
          'It is a sorting game with one mixed set of items and two or more named groups. Students decide which group each item belongs to, and the game checks every placement.',
      },
      {
        question: 'How do you play group sort?',
        answer:
          'Tap an item, then tap the group it belongs to. Repeat until every item has a group, then check the answers. On this page you can start over or play again with your own rows.',
      },
      {
        question: 'How many groups can a sorting activity have?',
        answer:
          'You choose the groups in the editor. Two to four groups with a few items each work well for a short class activity.',
      },
      {
        question: 'Do students drag items?',
        answer:
          'Students tap or click an item and then the group it belongs to, which also works on touch screens.',
      },
      {
        question: 'Is the group sort game maker free?',
        answer:
          'Yes. The free plan includes every template, with limits on saved activities and open assignment links. Open the editable example, replace it with your own content, and publish a student link.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'Can I use my own content?',
        answer:
          'Yes. Every template opens with an editable example. Replace it with your own words, questions, pairs, or groups for any subject or grade.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
    ],
    createLabel: 'Create a group sort activity',
  },
  'fill-blank': {
    type: 'fill-blank',
    breadcrumbLabel: 'Complete the sentence',
    seoTitle: 'Fill in the Blank Worksheet Maker for Teachers',
    description:
      'Make an online fill-in-the-blank worksheet: students type the missing word in each sentence, with an optional word bank. Edit a real example and share it.',
    h1: 'Fill in the blank worksheet maker students complete online',
    intro:
      'Complete the sentence gives students short sentences with one missing word. They type the answer, so it checks spelling and real recall rather than recognition. Add a word bank for younger or newer learners and remove it when you want more challenge.',
    exampleShape: 'questions',
    exampleCaption: 'Example sentences with the expected answer',
    studentSteps: [
      'Students open the assignment link and type their name if you collect names.',
      'They read each sentence and type the missing word, using the word bank if you included one.',
      'They submit, and you see each typed answer in the results.',
    ],
    useCases: [
      {
        title: 'Grammar patterns',
        detail:
          'Practice articles, prepositions, or verb forms in context instead of in isolation.',
      },
      {
        title: 'Spelling practice',
        detail:
          'Use sentences from the week’s reading so students spell new words in a meaningful sentence.',
      },
      {
        title: 'Reading follow-up',
        detail:
          'Take key sentences from a text and remove the word that carries the meaning.',
      },
    ],
    teacherTips: [
      'Make sure only one word fits each blank, or list every answer you accept, separated by a slash.',
      'Keep a word bank for starter groups and remove it for a harder version.',
      'Ask students to read each completed sentence aloud before you review scores.',
    ],
    faqs: [
      {
        question: 'Can students see a word bank?',
        answer:
          'Yes. You can include answer choices that students see as a word bank, or leave them out so students recall the word on their own.',
      },
      {
        question: 'What happens with spelling mistakes?',
        answer:
          'Typed answers are checked against the answer you set, ignoring capital letters and punctuation, so a misspelled word is marked wrong. You can list more than one accepted answer, separated by a slash. The results show each typed answer so you can spot near misses and decide what to reteach.',
      },
      {
        question: 'Is the fill in the blank template free to use?',
        answer:
          'Yes. The free plan includes every template, with limits on saved activities and open assignment links. Open the editable example, replace it with your own content, and publish a student link.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
      {
        question: 'Can I print it for students without devices?',
        answer:
          'Yes. Each assignment can be printed as a worksheet for students who work on paper.',
      },
    ],
    createLabel: 'Create a fill in the blank activity',
  },
  listening: {
    type: 'listening',
    breadcrumbLabel: 'Listening',
    seoTitle: 'Listening Quiz Template for Language Classes',
    description:
      'Make a listening quiz: students play a sentence read aloud by the browser voice and pick or type the key word. Edit a real example and share it as a student link.',
    h1: 'Listening quiz template for language practice',
    intro:
      'The listening template reads each sentence aloud with the browser’s speech voice. Students listen, then tap the key word they heard, or type it when you leave out answer choices. The sentence is never shown while students answer, so the activity checks listening rather than reading.',
    exampleShape: 'questions',
    exampleColumnLabels: ['Sentence read aloud', 'Key word'],
    exampleCaption:
      'Example spoken sentences and the key word students listen for',
    studentSteps: [
      'Students open the assignment link and type their name if you collect names.',
      'They press play to hear each sentence, then choose or type the word they heard.',
      'After they submit, the sentence appears in their review so they can check what was said, unless you turned off showing answers after submission.',
    ],
    useCases: [
      {
        title: 'Dictation',
        detail:
          'Check whether students can pick out and spell a target word from a short spoken sentence.',
      },
      {
        title: 'Vocabulary listening',
        detail:
          'Reuse the words from today’s lesson in new sentences so students hear them in context.',
      },
      {
        title: 'Pronunciation follow-up',
        detail:
          'Let students hear the model sentence, then repeat it aloud before answering.',
      },
    ],
    teacherTips: [
      'Keep sentences short: one idea with one key word.',
      'Write the sentence exactly as it should be heard, because the transcript is also the review text.',
      'Speech playback depends on the student’s browser, so try the link on a class device first.',
    ],
    faqs: [
      {
        question: 'Do I need to record audio?',
        answer:
          'No. The sentence you type is read aloud by the student’s browser voice, so there is nothing to record or upload.',
      },
      {
        question: 'What if a student’s browser cannot play the audio?',
        answer:
          'The play button is turned off and the activity shows that speech is not available in that browser. Try the link on a class device before you assign it.',
      },
      {
        question: 'Is the listening template free to use?',
        answer:
          'Yes. The free plan includes every template, with limits on saved activities and open assignment links. Open the editable example, replace it with your own content, and publish a student link.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'Can I use my own content?',
        answer:
          'Yes. Every template opens with an editable example. Replace it with your own words, questions, pairs, or groups for any subject or grade.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
    ],
    createLabel: 'Create a listening quiz',
  },
  'open-box': {
    type: 'open-box',
    breadcrumbLabel: 'Open the box',
    seoTitle: 'Open the Box Game Template for Speaking Prompts',
    description:
      'An editable open the box template: students open one box at a time to reveal a prompt and type an answer. Good for speaking practice and whole-class review.',
    h1: 'Open the box template for prompts and review rounds',
    intro:
      'Open the box puts each prompt behind a numbered box. Students open the boxes in any order and answer one prompt at a time. It suits whole-class review, speaking warm-ups, and exit tickets where you want short typed answers instead of multiple choice.',
    exampleShape: 'questions',
    exampleCaption: 'Example prompts with a model answer',
    makeSteps: {
      title: 'Open the box game maker: how to make one',
      steps: [
        'Write one prompt per box, such as a review question or a speaking task with a short answer.',
        'In the box beside the game, put each prompt on its own line: the prompt, a vertical bar, then the answer.',
        'Select "Play with my rows" and open a few boxes to check how the prompts read.',
        'Open the editor, add the same prompts, and save the activity with a free teacher account.',
        'Publish the student link, or open it on a projector and let the class choose the boxes.',
      ],
    },
    studentSteps: [
      'Students open the assignment link and type their name if you collect names.',
      'They tap a box to open its prompt, then type an answer.',
      'They submit when they finish, and you see each response in the results.',
    ],
    useCases: [
      {
        title: 'Speaking warm-ups',
        detail:
          'Project the boxes, let a student pick one, and have them answer aloud before typing.',
      },
      {
        title: 'Whole-class review',
        detail:
          'Turn last week’s key questions into a quick round at the start of class.',
      },
      {
        title: 'Exit tickets',
        detail:
          'Ask three short questions about today’s lesson and read the answers before planning tomorrow.',
      },
    ],
    teacherTips: [
      'Write prompts that have a short answer you can recognize, and add a model answer.',
      'Accept close variants when you review answers together.',
      'Strong prompts can be copied into a fill in the blank activity later.',
    ],
    faqs: [
      {
        question: 'Can I use open the box with the whole class?',
        answer:
          'Yes. Open the assignment on a projector and let students choose boxes, or share the link so each student answers on their own device.',
      },
      {
        question: 'Do answers have to match exactly?',
        answer:
          'Each prompt has a model answer for scoring. Capital letters and punctuation are ignored, but other differences are marked wrong, so add accepted alternatives separated by a slash. Review the typed responses in the results and talk through close variants with your class.',
      },
      {
        question: 'Is the open the box game maker free?',
        answer:
          'Yes. The free plan includes every template, with limits on saved activities and open assignment links. Open the editable example, replace it with your own content, and publish a student link.',
      },
      {
        question: 'Do students need an account?',
        answer:
          'No. Students open the assignment link in a browser and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
      },
      {
        question: 'Can I use my own content?',
        answer:
          'Yes. Every template opens with an editable example. Replace it with your own words, questions, pairs, or groups for any subject or grade.',
      },
      {
        question: 'How do I see how students did?',
        answer:
          'The assignment results list every attempt with the score and item-level answers, so you can see what the class missed. You can also download the results as a CSV file.',
      },
    ],
    createLabel: 'Create an open the box activity',
  },
};

export function getTemplateDetailGuide(
  type: string
): TemplateDetailGuide | undefined {
  return Object.hasOwn(TEMPLATE_DETAIL_GUIDES, type)
    ? TEMPLATE_DETAIL_GUIDES[type as TemplateDetailGuideType]
    : undefined;
}
