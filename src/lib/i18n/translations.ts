// 화면 문구. 항목 데이터(이름, 사실)는 src/data/entries.json 에 두 언어가 같이 있다.

export const SUPPORTED_LOCALES = ['en', 'ko'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const FALLBACK_LOCALE: AppLocale = 'en';

type Strings = {
  appName: string;
  openCount: string;
  openCountShort: string;
  bookOf: string;
  clearSearch: string;
  languageHint: string;
  version: string;
  progressTitle: string;
  progressSubtitle: string;
  bookLabel: string;
  englishNotYet: string;
  readThrough: string;
  changeProgress: string;
  tabCharacters: string;
  tabRaces: string;
  tabPlaces: string;
  tabTerms: string;
  chipAll: string;
  raceFilter: string;
  searchPlaceholder: string;
  noResults: string;
  settings: string;
  back: string;
  language: string;
  progress: string;
  about: string;
  disclaimer: string;
  sourceCode: string;
  privacyPolicy: string;
  report: string;
  reportHint: string;
  reportIssue: string;
  reportEmail: string;
  reportSubject: string;
  reportBody: string;
  notFound: string;
  newBadge: string;
  majorBadge: string;
  mentionedIn: string;
  revealMajor: string;
  appTagline: string;
  noMatches: string;
  typeCharacter: string;
  typeCreature: string;
  typeRace: string;
  typeGod: string;
  typePlace: string;
  typeTerm: string;
  progressOverline: string;
  chipNew: string;
  noMatchesHint: string;
  noMatchesHintLast: string;
  chooseBook: string;
  startWith: string;
  keepProgress: string;
  applyProgress: string;
  progressHintOpen: string;
  progressHintRaise: string;
  progressHintLower: string;
  tapToReveal: string;
  majorTwist: string;
  backToList: string;
  linkFailed: string;
};

export const translations: Record<AppLocale, Strings> = {
  en: {
    appName: 'Nunmasae Companion',
    openCount: '%{count} entries open so far.',
    openCountShort: '%{count} entries open',
    bookOf: 'Book %{n} of %{total}',
    clearSearch: 'Clear search',
    languageHint: 'Screen text and entry names.',
    version: 'Version %{v}',
    progressTitle: 'How far have you read?',
    progressSubtitle: 'Nothing past that point is shown.',
    bookLabel: 'Book %{n}',
    englishNotYet: 'English edition not yet published',
    readThrough: 'Read through Book %{n}',
    changeProgress: 'Change',
    tabCharacters: 'Characters',
    tabRaces: 'Races & Gods',
    tabPlaces: 'Places',
    tabTerms: 'Terms',
    chipAll: 'All',
    raceFilter: 'Filter characters by race',
    searchPlaceholder: 'Search names',
    noResults: 'Nothing here yet.',
    settings: 'Settings',
    back: 'Back',
    language: 'Language',
    progress: 'Reading progress',
    about: 'About',
    disclaimer:
      'Unofficial fan project. Not affiliated with the author, Golden Bough, Krafton or HarperCollins. No ads, no donations.',
    sourceCode: 'Source code',
    privacyPolicy: 'Privacy policy',
    report: 'Report a mistake',
    reportHint:
      'Facts are summarized from secondary sources, not the books themselves, so some may be wrong or placed in the wrong book. Let us know and we will fix it.',
    reportIssue: 'Report on GitHub',
    reportEmail: 'Report by email',
    reportSubject: 'Mistake: ',
    reportBody:
      'Entry name:\nRead-through setting when you saw it (Book): %{n}\nWhat is wrong:\nWhat is right (as far as you know):\n',
    notFound: 'No such entry up to Book %{n}.',
    newBadge: 'New',
    majorBadge: 'Major',
    mentionedIn: 'Mentioned in',
    revealMajor: 'Major twist, tap to reveal',
    appTagline: 'A spoiler-free glossary of characters, races, places and terms.',
    noMatches: 'No names match up to Book %{n}.',
    typeCharacter: 'Character',
    typeCreature: 'Creature',
    typeRace: 'Race',
    typeGod: 'God',
    typePlace: 'Place',
    typeTerm: 'Term',
    progressOverline: 'Reading progress',
    chipNew: 'New',
    noMatchesHint: 'Names from later books stay hidden. Check the spelling, or search the Korean name.',
    noMatchesHintLast: 'Check the spelling, or search the Korean name.',
    chooseBook: 'Choose a book',
    startWith: 'Start with Book %{n}',
    keepProgress: 'Keep Book %{n}',
    applyProgress: 'Show through Book %{n}',
    progressHintOpen: 'Everything up to the end of Book %{n} opens. You can change this anytime.',
    progressHintRaise: 'Entries and facts up to the end of Book %{n} will open, marked New.',
    progressHintLower: 'Everything after Book %{n} will be hidden again.',
    tapToReveal: 'Tap to reveal',
    majorTwist: 'Major twist',
    backToList: 'Back to the list',
    linkFailed: 'Could not open this. Long-press the address to copy it.',
  },
  ko: {
    appName: '눈마새 길잡이',
    openCount: '지금까지 %{count}개 항목이 열려 있습니다.',
    openCountShort: '항목 %{count}개 열림',
    bookOf: '전체 %{total}권 중 %{n}권',
    clearSearch: '검색어 지우기',
    languageHint: '화면 문구와 항목 이름에 적용됩니다.',
    version: '버전 %{v}',
    progressTitle: '어디까지 읽었나요?',
    progressSubtitle: '그 지점까지 나온 것만 보여 줍니다.',
    bookLabel: '%{n}권',
    englishNotYet: '영문판 미출간',
    readThrough: '%{n}권까지 읽음',
    changeProgress: '변경',
    tabCharacters: '인물',
    tabRaces: '종족·신',
    tabPlaces: '장소',
    tabTerms: '용어',
    chipAll: '전체',
    raceFilter: '종족별로 인물 보기',
    searchPlaceholder: '이름 검색',
    noResults: '아직 나온 항목이 없습니다.',
    settings: '설정',
    back: '뒤로',
    language: '언어',
    progress: '읽은 지점',
    about: '정보',
    disclaimer:
      '비공식 팬 프로젝트입니다. 작가, 황금가지, 크래프톤, HarperCollins와 관계가 없습니다. 광고와 후원이 없습니다.',
    sourceCode: '소스 코드',
    privacyPolicy: '개인정보처리방침',
    report: '틀린 정보 알리기',
    reportHint:
      '사실은 책 원문이 아니라 2차 자료를 바탕으로 정리해서 틀리거나 권이 어긋난 곳이 있을 수 있습니다. 알려 주시면 고치겠습니다.',
    reportIssue: 'GitHub 이슈로 알리기',
    reportEmail: '메일로 알리기',
    reportSubject: '틀린 정보: ',
    reportBody: '항목 이름:\n본 화면의 읽은 지점(권): %{n}\n틀린 내용:\n맞는 내용(아는 만큼):\n',
    notFound: '%{n}권까지 나온 항목이 아닙니다.',
    newBadge: '새로 나옴',
    majorBadge: '주요',
    mentionedIn: '언급된 곳',
    revealMajor: '주요 반전, 눌러서 보기',
    appTagline: '인물, 종족, 장소, 용어를 스포일러 없이 찾아보는 용어집입니다.',
    noMatches: '%{n}권까지 나온 이름 중에 일치하는 것이 없습니다.',
    typeCharacter: '인물',
    typeCreature: '생물',
    typeRace: '종족',
    typeGod: '신',
    typePlace: '장소',
    typeTerm: '용어',
    progressOverline: '읽은 지점',
    chipNew: '새로 나옴',
    noMatchesHint: '뒤 권에 나오는 이름은 보이지 않습니다. 철자를 확인하거나 초성으로 찾아보세요.',
    noMatchesHintLast: '철자를 확인하거나 초성으로 찾아보세요.',
    chooseBook: '권을 골라 주세요',
    startWith: '%{n}권으로 시작',
    keepProgress: '%{n}권 그대로 두기',
    applyProgress: '%{n}권까지 보기',
    progressHintOpen: '%{n}권 끝까지의 내용이 열립니다. 언제든 바꿀 수 있습니다.',
    progressHintRaise: '%{n}권 끝까지의 항목과 사실이 열리고 새로 나옴으로 표시됩니다.',
    progressHintLower: '%{n}권 뒤의 내용은 다시 가려집니다.',
    tapToReveal: '눌러서 보기',
    majorTwist: '주요 반전',
    backToList: '목록으로',
    linkFailed: '열 수 없습니다. 주소를 길게 눌러 복사해 주세요.',
  },
};
