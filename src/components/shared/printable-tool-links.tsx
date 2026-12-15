import { getLocale, type Locale } from '@/lib/locale';

type PrintableToolCopy = {
  title: string;
  /** Shown outside English: both tools only have English pages for now. */
  note?: string;
  bingo: string;
  board: string;
};

/**
 * The printable tools have English pages only, so every locale links to the
 * same English URLs; non-English anchors pair the local name with the English
 * phrase and the block says the tools are in English.
 */
const PRINTABLE_TOOL_COPY: Record<Locale, PrintableToolCopy> = {
  en: {
    title: 'Printable classroom tools',
    bingo: 'bingo game generator',
    board: 'board game maker',
  },
  es: {
    title: 'Herramientas imprimibles para clase',
    note: 'Estas dos herramientas tienen por ahora la interfaz en inglés.',
    bingo: 'Generador de bingo (bingo game generator)',
    board: 'Creador de juegos de mesa (board game maker)',
  },
  fr: {
    title: 'Outils imprimables pour la classe',
    note: 'Ces deux outils sont pour l’instant en anglais.',
    bingo: 'Générateur de bingo (bingo game generator)',
    board: 'Créateur de jeux de plateau (board game maker)',
  },
  de: {
    title: 'Druckbare Unterrichtswerkzeuge',
    note: 'Beide Werkzeuge gibt es derzeit nur auf Englisch.',
    bingo: 'Bingo-Generator (bingo game generator)',
    board: 'Brettspiel-Ersteller (board game maker)',
  },
  it: {
    title: 'Strumenti stampabili per la classe',
    note: 'Per ora questi due strumenti sono in inglese.',
    bingo: 'Generatore di bingo (bingo game generator)',
    board: 'Creatore di giochi da tavolo (board game maker)',
  },
  'pt-BR': {
    title: 'Ferramentas imprimíveis para a sala de aula',
    note: 'Por enquanto, essas duas ferramentas estão em inglês.',
    bingo: 'Gerador de bingo (bingo game generator)',
    board: 'Criador de jogos de tabuleiro (board game maker)',
  },
  ja: {
    title: '印刷できる授業ツール',
    note: 'この2つのツールは現在英語版のみです。',
    bingo: 'ビンゴ作成ツール（bingo game generator）',
    board: 'ボードゲーム作成ツール（board game maker）',
  },
  ko: {
    title: '인쇄용 수업 도구',
    note: '두 도구는 현재 영어 화면으로만 제공됩니다.',
    bingo: '빙고 생성기 (bingo game generator)',
    board: '보드게임 만들기 (board game maker)',
  },
  zh: {
    title: '可打印的课堂工具',
    note: '这两个工具目前只有英文界面。',
    bingo: '宾果卡生成器（bingo game generator）',
    board: '棋盘游戏制作器（board game maker）',
  },
  ar: {
    title: 'أدوات صفية قابلة للطباعة',
    note: 'هاتان الأداتان متاحتان حاليًا بالإنجليزية فقط.',
    bingo: 'مولّد البينغو (bingo game generator)',
    board: 'صانع ألعاب اللوح (board game maker)',
  },
};

export function PrintableToolLinks() {
  const locale = getLocale();
  const copy = PRINTABLE_TOOL_COPY[locale] ?? PRINTABLE_TOOL_COPY.en;
  const hrefLang = locale === 'en' ? undefined : 'en';

  return (
    <section aria-labelledby="printable-tools-heading" className="space-y-3">
      <h2 id="printable-tools-heading" className="text-2xl font-semibold">
        {copy.title}
      </h2>
      {copy.note ? (
        <p className="text-sm leading-6 text-muted-foreground">{copy.note}</p>
      ) : null}
      <ul className="flex flex-col gap-2 sm:flex-row sm:gap-6">
        <li>
          <a
            href="/bingo-game-generator"
            hrefLang={hrefLang}
            className="text-primary underline-offset-4 hover:underline"
          >
            {copy.bingo}
          </a>
        </li>
        <li>
          <a
            href="/board-game-maker"
            hrefLang={hrefLang}
            className="text-primary underline-offset-4 hover:underline"
          >
            {copy.board}
          </a>
        </li>
      </ul>
    </section>
  );
}
