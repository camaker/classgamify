/**
 * English FAQ copy for the hand-built teacher guide pages. Answers describe
 * what the product does today; keep them in sync with the student runner,
 * assignment results, and plan limits before adding claims.
 */
export type GuideFaq = {
  answer: string;
  question: string;
};

export const QUIZ_GUIDE_FAQS: GuideFaq[] = [
  {
    question: 'What is a classroom quiz game?',
    answer:
      'A classroom quiz game turns review questions into something students play instead of a plain test. In ClassGamify each student sees one question at a time with large answer tiles, and you see every attempt afterwards.',
  },
  {
    question: 'How do I make a classroom quiz game?',
    answer:
      'Open the quiz template, replace the example questions, choices, and explanations with your own, save the activity, and publish an assignment link. Students open the link in a browser and play.',
  },
  {
    question: 'Do students need an account to play?',
    answer:
      'No. Students open the assignment link and type their name if you collect names. Only the teacher needs an account to save activities and read results.',
  },
  {
    question: 'Is the classroom quiz maker free?',
    answer:
      'Yes. The free plan includes every template, with limits on saved activities and open assignment links. The pricing page lists the current limits.',
  },
  {
    question: 'Can I see which questions my class missed?',
    answer:
      'Yes. The assignment results show each attempt, its score, and the answer given for every question, so you can spot the concept that needs another example.',
  },
  {
    question: 'Should I use a quiz or a matching game?',
    answer:
      'Use a quiz when each question has one clear answer, such as a fact, a definition, or a grammar choice. Use a matching game when you have a list of terms and their partners. The matching game guide shows that format.',
  },
  {
    question: 'Can ClassGamify write the questions for me?',
    answer:
      'You can ask for an AI draft from your lesson material and then edit it in the editor. Nothing is published until you review it, and the free plan includes a monthly allowance of AI drafts.',
  },
  {
    question: 'Can I print a quiz for students without devices?',
    answer:
      'Yes. Each assignment can be printed as a worksheet for students who work on paper.',
  },
];

export const MATCHING_GUIDE_FAQS: GuideFaq[] = [
  {
    question: 'What is a matching game maker?',
    answer:
      'A matching game maker turns a list of pairs, such as words and meanings, into a game students play. You write the pairs once and ClassGamify builds the activity and records each student attempt.',
  },
  {
    question: 'How do I make a matching game for my class?',
    answer:
      'Open the matching pairs template, replace the example pairs with your own terms and partners, save it, and publish an assignment link. Students open the link and match each card with its partner.',
  },
  {
    question: 'How many pairs should a matching game have?',
    answer:
      'Six to ten pairs is enough for a five-minute check. Keep every partner distinct so that no two answers fit the same term.',
  },
  {
    question: 'What can I match besides vocabulary?',
    answer:
      'Anything that comes in pairs: words and translations, events and dates, countries and capitals, formulas and what they calculate, or a description and its name.',
  },
  {
    question: 'Do students need an account?',
    answer:
      'No. Students open the link in a browser and type their name if you collect names. Only the teacher needs an account.',
  },
  {
    question: 'Is the matching game free to use?',
    answer:
      'Yes. The free plan includes every template, with limits on saved activities and open assignment links. See the pricing page for the current limits.',
  },
  {
    question: 'How is matching pairs different from match up and line match?',
    answer:
      'They use the same kind of content, a list of pairs, and show it differently. Matching pairs shows cards to connect, match up asks students to pick the right answer for each term, and line match is the two-column worksheet style.',
  },
  {
    question: 'Can I see which pairs students mixed up?',
    answer:
      'Yes. The assignment results include item-level answers for every submitted attempt, so you can see the pairs the class found hard.',
  },
];

export const REVIEW_GUIDE_FAQS: GuideFaq[] = [
  {
    question: 'What is a review game for the classroom?',
    answer:
      'A review game turns the key facts of a unit into a short activity students play before a test. The goal is to find out what students still mix up while there is time to reteach.',
  },
  {
    question: 'How do I turn a unit review into a game?',
    answer:
      'List eight to twelve things students must know, choose a template that fits the content, replace the example in the editor, and publish a link. Students play on any device with a browser.',
  },
  {
    question: 'Which game format works best for review?',
    answer:
      'Use a quiz for facts and definitions, matching for term and meaning pairs, group sort for categories, and fill blank for sentences. You can copy the same content from one template to another that uses the same kind of content.',
  },
  {
    question: 'How long should a review game take?',
    answer:
      'Aim for five to ten minutes. A short activity is easier to repeat, and the results tell you what to review next.',
  },
  {
    question: 'Do students need accounts or devices at school?',
    answer:
      'Students need no account, only a browser and the link. For students without devices you can print the assignment as a worksheet.',
  },
  {
    question: 'Can I use the results to plan reteaching?',
    answer:
      'Yes. The results page lists each attempt with item-level answers, so you can see which questions the class missed and start tomorrow with those.',
  },
  {
    question: 'Is it free to make a review game?',
    answer:
      'Yes. The free plan includes every template, with limits on saved activities and open assignment links. The pricing page lists the current limits.',
  },
];

export const SPELLING_GUIDE_FAQS: GuideFaq[] = [
  {
    question: 'What is a spelling game generator?',
    answer:
      'A spelling game generator turns a word list into practice. On this page you paste your words and get a type-the-word drill with the first letter and the number of letters as hints.',
  },
  {
    question: 'How do I make a spelling game from my word list?',
    answer:
      'Paste one word per line into the box on this page and press the button to practice right away. Use Send to students for a practice link without scores. To give it to students as a link with scores, create a fill blank or listening activity from the same list.',
  },
  {
    question: 'Does the practice on this page save my words?',
    answer:
      'No. The practice runs in your browser and nothing is stored or sent anywhere. If you share the practice, your words travel inside the link itself. To keep a word list and collect student results, save it as an activity with a teacher account.',
  },
  {
    question: 'Can students practice by listening and typing?',
    answer:
      'Yes. The listening template plays a spoken prompt and students type what they hear, which suits dictation and spelling follow-up. The hear button on this page uses your browser voice when it is available.',
  },
  {
    question: 'How many words should a spelling list have?',
    answer:
      'Eight to twelve words suits a short daily practice. Group words by spelling pattern so students notice the pattern as well as the word.',
  },
  {
    question: 'Do students need an account?',
    answer:
      'No. Students open the assignment link in a browser and type their name if you collect names.',
  },
  {
    question: 'Is it free?',
    answer:
      'The practice on this page is free to use without an account. Saved activities and assignment links are covered by the free plan, which has limits listed on the pricing page.',
  },
];

export const WORKSHEETS_GUIDE_FAQS: GuideFaq[] = [
  {
    question: 'What is a matching worksheet generator?',
    answer:
      'A matching worksheet generator turns pairs of terms and meanings into a worksheet. In ClassGamify you write the pairs once, and students complete the worksheet online or on paper while you see the scores.',
  },
  {
    question: 'Can I make a matching worksheet for free?',
    answer:
      'Yes. The free plan includes every worksheet-style template, with limits on saved activities and open assignment links. The pricing page lists the current limits.',
  },
  {
    question: 'How do I create a matching worksheet for my class?',
    answer:
      'Open the line match template, replace the example pairs with your own, save it, and publish a student link. You can also print the same assignment as a paper worksheet.',
  },
  {
    question: 'Can students take the matching quiz online?',
    answer:
      'Yes. Students open the link in a browser, connect each prompt to its match, and submit. The quiz is scored automatically and the attempt appears in your results.',
  },
  {
    question: 'Can I print the matching quiz as a worksheet?',
    answer:
      'Yes. Each assignment can be printed as a matching worksheet for students who work on paper, using the same pairs as the online quiz.',
  },
  {
    question: 'What other worksheets can I make?',
    answer:
      'Fill in the blanks for grammar and spelling, group sorting for categories, and listening prompts for dictation. They all use the same editor and the same student link.',
  },
  {
    question: 'Do students need an account to take the matching quiz?',
    answer:
      'No. Students open the link and type their name if you collect names. Only the teacher needs an account.',
  },
  {
    question: 'How do I see how students did?',
    answer:
      'The assignment results list every attempt with the score and item-level answers, and you can download them as a CSV file.',
  },
  {
    question:
      'What is the difference between a matching quiz and a matching worksheet?',
    answer:
      'They use the same list of pairs. A matching quiz is answered online and scored automatically; a matching worksheet is the printed version students complete on paper.',
  },
];

export const WORKSHEETS_GUIDE_FAQS_ES: GuideFaq[] = [
  {
    question: '¿Qué es un generador de fichas de emparejar?',
    answer:
      'Un generador de fichas de emparejar convierte parejas de términos y significados en una ficha. En ClassGamify escribes las parejas una vez y el alumnado completa la ficha en línea o en papel, mientras tú ves las puntuaciones.',
  },
  {
    question: '¿Puedo crear una ficha de emparejar gratis?',
    answer:
      'Sí. El plan gratuito incluye todas las plantillas, con límites en las actividades guardadas y en los enlaces de tarea abiertos. La página de precios muestra los límites actuales.',
  },
  {
    question: '¿Cómo creo una ficha de emparejar para mi clase?',
    answer:
      'Abre la plantilla de unión con líneas, sustituye el ejemplo por tus propias parejas, guárdala y publica un enlace para el alumnado. También puedes imprimir la misma tarea como ficha en papel.',
  },
  {
    question: '¿El alumnado necesita una cuenta?',
    answer:
      'No. El alumnado abre el enlace en el navegador y escribe su nombre si tú lo pides. Solo el docente necesita una cuenta para guardar actividades y ver resultados.',
  },
  {
    question: '¿Puedo imprimir la ficha?',
    answer:
      'Sí. Cada tarea se puede imprimir como ficha para quienes trabajan en papel.',
  },
  {
    question: '¿Qué otras fichas puedo crear?',
    answer:
      'Completar huecos para gramática y ortografía, clasificar en grupos para categorías y audios para dictado. Todas usan el mismo editor y el mismo enlace para el alumnado.',
  },
  {
    question: '¿Cómo veo cómo les fue al alumnado?',
    answer:
      'Los resultados de la tarea muestran cada intento con su puntuación y las respuestas por elemento, y puedes descargarlos como archivo CSV.',
  },
];

export const JUEGOS_PARA_CLASE_FAQS: GuideFaq[] = [
  {
    question: '¿Qué son los juegos para clase?',
    answer:
      'Son actividades que el alumnado juega en lugar de resolver una prueba aburrida. Con ClassGamify escribes el contenido una vez, lo conviertes en cuestionario, parejas, clasificación u otros formatos y ves los resultados después.',
  },
  {
    question: '¿Cómo creo un juego para mi clase?',
    answer:
      'Elige una plantilla, sustituye el ejemplo por tus propias preguntas, parejas o palabras, guarda la actividad y publica un enlace para el alumnado. El alumnado lo abre en el navegador y juega.',
  },
  {
    question: '¿El alumnado necesita una cuenta?',
    answer:
      'No. El alumnado abre el enlace y escribe su nombre si tú lo pides. Solo el docente necesita una cuenta para guardar actividades y ver los resultados.',
  },
  {
    question: '¿Es gratis?',
    answer:
      'Sí. El plan gratuito incluye todas las plantillas, con límites en las actividades guardadas y en los enlaces de tarea abiertos. La página de precios muestra los límites actuales.',
  },
  {
    question: '¿Qué formatos de juego hay?',
    answer:
      'Hay ocho plantillas: cuestionario, encontrar parejas, relacionar, relacionar con líneas, clasificar en grupos, completar la frase, comprensión auditiva y abrir la caja. Algunas usan preguntas, otras parejas de palabras o grupos.',
  },
  {
    question: '¿Puedo ver qué le costó más a la clase?',
    answer:
      'Sí. Los resultados de cada tarea muestran todos los intentos con la puntuación y las respuestas por elemento, y puedes descargarlos como archivo CSV.',
  },
  {
    question: '¿Puedo imprimirlo para quienes no tienen dispositivo?',
    answer:
      'Sí. Cada tarea se puede imprimir como ficha para el alumnado que trabaja en papel.',
  },
];

export const BINGO_GENERATOR_FAQS: GuideFaq[] = [
  {
    question: 'What is a bingo game generator?',
    answer:
      'A bingo game generator turns a word list into printable bingo cards. You paste the words, choose a grid size, and the tool places the words in a different order for each card.',
  },
  {
    question: 'How do I make bingo cards for my class?',
    answer:
      'Paste one word or short phrase per line, choose a 3x3, 4x4, or 5x5 grid, pick how many cards you need, and press Print cards. Cut the pages apart if you want one card per student or pair.',
  },
  {
    question: 'How many words do I need for a bingo card?',
    answer:
      'A 3x3 card needs 8 words when the free space is on, a 4x4 card needs 16, and a 5x5 card needs 24. Add a few extra words so the cards can vary.',
  },
  {
    question: 'Can I print several different cards at once?',
    answer:
      'Yes. Choose 2, 4, 6, or 8 cards and the generator shuffles the word list for each card. Use Shuffle cards to deal a fresh set.',
  },
  {
    question: 'Do students need an account to play bingo?',
    answer:
      'No. The bingo cards are printed on paper, so students only need the card and something to mark it. If you want a scored activity, turn the same word list into a ClassGamify assignment link.',
  },
  {
    question: 'Is the bingo card generator free?',
    answer:
      'Yes. This page is free to use and does not save your word list. A share link carries the words inside the link itself. A ClassGamify account is only needed when you want to save an activity and collect student results.',
  },
  {
    question: 'What can I use bingo cards for?',
    answer:
      'Use them for vocabulary review, listening practice, word recognition, or a quick filler at the end of a lesson. Read a clue aloud and ask students to cover the matching word.',
  },
];

export const BOARD_GAME_MAKER_FAQS: GuideFaq[] = [
  {
    question: 'What is a board game maker?',
    answer:
      'A board game maker turns your prompts into a printable board. Each space holds one question or task, and students move around the board with a die and answer the prompt where they land.',
  },
  {
    question: 'How do I make a printable board game?',
    answer:
      'Give the board a title, paste one prompt per line, choose the number of columns, and press Print board. The first space becomes START and the last becomes FINISH.',
  },
  {
    question: 'How many spaces should a board game have?',
    answer:
      'Six to 30 spaces works well. A short board with 8 to 12 prompts is enough for a five-minute review round; a longer board suits a full lesson or a station activity.',
  },
  {
    question: 'Do I need dice and counters?',
    answer:
      'Yes. One die and a small counter per player or group are enough. If you do not have counters, students can use a coin, a button, or a scrap of paper.',
  },
  {
    question: 'Can I use my own questions and vocabulary?',
    answer:
      'Yes. Every space is editable, so you can use review questions, vocabulary prompts, grammar tasks, or classroom instructions such as move forward or roll again.',
  },
  {
    question: 'Is the board game maker free?',
    answer:
      'Yes. The printable board tool is free and does not save your prompts. A share link carries the prompts inside the link itself. A ClassGamify account is only needed when you want to save the same content as an online assignment and collect scores.',
  },
  {
    question: 'Can students play the same questions online?',
    answer:
      'Yes. Put the same prompts into the open the box template for whole-class turns, the quiz template for individual answers, or group sort when the content is a set of categories.',
  },
];

export const SPELLING_WORKSHEET_FAQS: GuideFaq[] = [
  {
    question: 'What is a spelling worksheet generator?',
    answer:
      'A spelling worksheet generator turns your weekly word list into a printable page of exercises. You paste the words once and the tool builds missing letter, unscramble, matching, and look-cover-write activities from the same list, with an answer key.',
  },
  {
    question: 'How do I make a spelling worksheet from my word list?',
    answer:
      'Paste one word per line, choose the exercises you want, and press Print worksheet. Add a clue after a dash, such as "night - the time when it is dark", if you want students to match each word to its meaning.',
  },
  {
    question: 'Can I print the worksheet and the answer key?',
    answer:
      'Yes. The worksheet prints on its own, and the answer key starts on a new page so you can keep it separate. Use Shuffle the order to print a second version with the words in a different order.',
  },
  {
    question: 'Do I need an account to use it?',
    answer:
      'No. The generator runs in your browser, does not ask you to sign up, and does not save your word list. A ClassGamify account is only needed if you want to turn the list into an online activity with student scores.',
  },
  {
    question: 'Are there ready-made spelling lists by grade?',
    answer:
      'Yes. The grade and topic menu loads a starter list for kindergarten to grade 5, from short a words and sh, ch and th up to silent letters, adding -ing, and commonly misspelled words. Print it as it is or edit the words before printing.',
  },
  {
    question: 'Which grades is it for?',
    answer:
      'It works best from kindergarten to grade 5 and for English learners. Younger students do well with five to eight short words and the matching exercise; older students can handle twelve words with clues and the unscramble section.',
  },
  {
    question:
      'What is the difference between a spelling worksheet and a spelling game?',
    answer:
      'A spelling worksheet is done on paper, at a desk or at home, and you mark it yourself. A spelling game runs on a screen, checks each answer straight away, and can report scores. Many teachers print the worksheet for homework and use the spelling game generator for practice in class.',
  },
];
