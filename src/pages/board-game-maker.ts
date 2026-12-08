export const BOARD_GAME_COLUMNS = [3, 4, 5] as const;

export type BoardGameColumnCount = (typeof BOARD_GAME_COLUMNS)[number];

export type BoardGameSpaceKind = 'finish' | 'space' | 'start';

export type BoardGameSpace = {
  index: number;
  kind: BoardGameSpaceKind;
  label: string;
};

export type BoardGameInvalid = {
  errors: string[];
  spaces: string[];
  status: 'invalid';
};

export type BoardGameReady = {
  columns: BoardGameColumnCount;
  spaces: BoardGameSpace[];
  status: 'ready';
  title: string;
};

export type BoardGameResult = BoardGameInvalid | BoardGameReady;

export const BOARD_GAME_MAX_SPACES = 30;
export const BOARD_GAME_MIN_SPACES = 6;
export const BOARD_GAME_TITLE_MAX_LENGTH = 80;

/** One prompt per line. Commas stay inside a prompt. */
export function parseBoardGameSpaces(input: string): string[] {
  return input
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function buildBoardGame({
  columns,
  spacesText,
  title,
}: {
  columns: BoardGameColumnCount;
  spacesText: string;
  title: string;
}): BoardGameResult {
  const spaces = parseBoardGameSpaces(spacesText);
  const errors: string[] = [];
  const normalizedTitle = title.trim() || 'Classroom review board';

  if (normalizedTitle.length > BOARD_GAME_TITLE_MAX_LENGTH) {
    errors.push(
      `Keep the board title under ${BOARD_GAME_TITLE_MAX_LENGTH} characters.`
    );
  }
  if (!BOARD_GAME_COLUMNS.includes(columns)) {
    errors.push('Choose 3, 4, or 5 columns.');
  }
  if (spaces.length < BOARD_GAME_MIN_SPACES) {
    errors.push(`Add at least ${BOARD_GAME_MIN_SPACES} spaces.`);
  }
  if (spaces.length > BOARD_GAME_MAX_SPACES) {
    errors.push(`Use ${BOARD_GAME_MAX_SPACES} spaces or fewer.`);
  }

  if (errors.length > 0) {
    return { errors, spaces, status: 'invalid' };
  }

  return {
    columns,
    spaces: spaces.map((label, index) => ({
      index: index + 1,
      kind:
        index === 0
          ? 'start'
          : index === spaces.length - 1
            ? 'finish'
            : 'space',
      label,
    })),
    status: 'ready',
    title: normalizedTitle,
  };
}
