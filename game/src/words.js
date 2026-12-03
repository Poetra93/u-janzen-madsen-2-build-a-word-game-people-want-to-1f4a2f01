// WORD RAIN — words.js
// One job: the dictionary, word validation, and what a word is worth.
// A tight list of common English words, 3 to 7 letters, one bucket per
// length (a checker script verifies every bucket). A word counts if it is
// in the list, or if it is a plural formed by adding S to a listed word
// (CATS from CAT). A word found already in this run does not count twice.

import { CONFIG } from './config.js';

// 3-letter words
const WORDS_3 = [
  'ACT', 'ADD', 'AGE', 'AGO', 'AIR', 'ALL', 'AND', 'ANT',
  'APE', 'APT', 'ARC', 'ARM', 'ART', 'ASH', 'ASK', 'ATE',
  'AWE', 'AXE', 'BAD', 'BAG', 'BAN', 'BAR', 'BAT', 'BAY',
  'BED', 'BEE', 'BEG', 'BET', 'BID', 'BIG', 'BIN', 'BIT',
  'BOW', 'BOX', 'BOY', 'BUD', 'BUG', 'BUN', 'BUS', 'BUT',
  'BUY', 'CAB', 'CAN', 'CAP', 'CAR', 'CAT', 'COD', 'COG',
  'COP', 'COW', 'COY', 'CRY', 'CUB', 'CUE', 'CUP', 'CUT',
  'DAD', 'DAM', 'DAY', 'DEN', 'DEW', 'DID', 'DIE', 'DIG',
  'DIM', 'DIP', 'DOG', 'DOT', 'DRY', 'DUB', 'DUE', 'DUG',
  'EAR', 'EAT', 'EEL', 'EGG', 'EGO', 'ELK', 'ELM', 'END',
  'ERA', 'EVE', 'EYE', 'FAN', 'FAR', 'FAT', 'FED', 'FEE',
  'FEW', 'FIG', 'FIN', 'FIR', 'FIT', 'FIX', 'FLU', 'FLY',
  'FOG', 'FOR', 'FUN', 'FUR', 'GAG', 'GAP', 'GAS', 'GAY',
  'GEM', 'GET', 'GIG', 'GIN', 'GOD', 'GOT', 'GUM', 'GUN',
  'GUT', 'GUY', 'HAM', 'HAS', 'HAT', 'HAY', 'HEN', 'HER',
  'HEY', 'HID', 'HIM', 'HIP', 'HIS', 'HIT', 'HOG', 'HOP',
  'HOT', 'HOW', 'HUB', 'HUE', 'HUG', 'HUM', 'HUT', 'ICE',
  'ILL', 'INK', 'INN', 'ION', 'ITS', 'JAM', 'JAR', 'JAW',
  'JET', 'JOB', 'JOG', 'JOY', 'JUG', 'JUT', 'KEG', 'KEN',
  'KEY', 'KID', 'KIN', 'KIT', 'LAB', 'LAD', 'LAG', 'LAM',
  'LAP', 'LAW', 'LAY', 'LEG', 'LET', 'LID', 'LIE', 'LIP',
  'LIT', 'LOG', 'LOT', 'LOW', 'MAD', 'MAN', 'MAP', 'MAR',
  'MAT', 'MAY', 'MEN', 'MET', 'MIX', 'MOM', 'MOP', 'MUD',
  'MUG', 'NAP', 'NET', 'NEW', 'NIL', 'NOD', 'NOR', 'NOT',
  'NOW', 'NUT', 'OAK', 'OAR', 'OAT', 'ODD', 'OFF', 'OIL',
  'OLD', 'ONE', 'OPT', 'ORB', 'ORE', 'OUR', 'OUT', 'OWE',
  'OWL', 'OWN', 'PAD', 'PAL', 'PAN', 'PAT', 'PAW', 'PAY',
  'PEA', 'PEN', 'PER', 'PET', 'PIE', 'PIG', 'PIN', 'PIT',
  'PLY', 'POD', 'POP', 'POT', 'PRO', 'PRY', 'PUB', 'PUN',
  'PUP', 'PUT', 'RAG', 'RAM', 'RAN', 'RAP', 'RAT', 'RAW',
  'RAY', 'RED', 'RIB', 'RID', 'RIG', 'RIM', 'RIP', 'ROB',
  'ROD', 'ROT', 'ROW', 'RUB', 'RUG', 'RUM', 'RUN', 'RUT',
  'SAD', 'SAG', 'SAP', 'SAT', 'SAW', 'SAY', 'SEA', 'SEE',
  'SET', 'SEW', 'SEX', 'SHE', 'SHY', 'SIN', 'SIP', 'SIR',
  'SIT', 'SIX', 'SKI', 'SKY', 'SLY', 'SOB', 'SOD', 'SON',
  'SOP', 'SOW', 'SOY', 'SPA', 'SPY', 'STY', 'SUB', 'SUE',
  'SUM', 'SUN', 'TAB', 'TAG', 'TAN', 'TAP', 'TAR', 'TAX',
  'TEA', 'TEN', 'THE', 'TIE', 'TIN', 'TIP', 'TOE', 'TON',
  'TOO', 'TOP', 'TOW', 'TOY', 'TRY', 'TUB', 'TUG', 'TWO',
  'USE', 'VAN', 'VAT', 'VET', 'VIA', 'VOW', 'WAR', 'WAS',
  'WAX', 'WAY', 'WEB', 'WET', 'WHO', 'WHY', 'WIN', 'WIT',
  'WOK', 'WON', 'YAK', 'YAM', 'YAP', 'YAW', 'YEN', 'YES',
  'YET', 'YOU', 'ZIP', 'ZOO',
];

// 4-letter words
const WORDS_4 = [
  'ABLE', 'ACID', 'ACRE', 'AGED', 'ALSO', 'AREA', 'ARMY', 'AWAY',
  'BABY', 'BACK', 'BAKE', 'BALL', 'BAND', 'BANK', 'BARE', 'BARK',
  'BARN', 'BASE', 'BATH', 'BEAD', 'BEAM', 'BEAN', 'BEAR', 'BEAT',
  'BEEF', 'BEEN', 'BEER', 'BELL', 'BELT', 'BEND', 'BENT', 'BEST',
  'BETA', 'BIKE', 'BILL', 'BIND', 'BIRD', 'BITE', 'BLOW', 'BLUE',
  'BOAT', 'BODY', 'BOIL', 'BOLD', 'BOLT', 'BOND', 'BONE', 'BOOK',
  'BOOM', 'BOOT', 'BORE', 'BORN', 'BOSS', 'BOTH', 'BOUT', 'BOWL',
  'BULB', 'BULK', 'BULL', 'BUMP', 'BURN', 'BUSH', 'BUSY', 'BUZZ',
  'CAFE', 'CAGE', 'CAKE', 'CALF', 'CALL', 'CALM', 'CAME', 'CAMP',
  'CANE', 'CAPE', 'CARD', 'CARE', 'CART', 'CASE', 'CASH', 'CAST',
  'CAVE', 'CELL', 'CENT', 'CHAP', 'CHAR', 'CHAT', 'CHEF', 'CHEW',
  'CHIN', 'CHIP', 'CHOP', 'CITE', 'CITY', 'CLAD', 'CLAM', 'CLAN',
  'CLAP', 'CLAW', 'CLAY', 'CLIP', 'CLUB', 'CLUE', 'COAL', 'COAT',
  'CODE', 'COIL', 'COIN', 'COLD', 'COLT', 'COMB', 'COME', 'CONE',
  'COOK', 'COOL', 'COPE', 'COPY', 'CORD', 'CORE', 'CORK', 'CORN',
  'COST', 'COZY', 'CRAB', 'CREW', 'CRIB', 'CROP', 'CROW', 'CUBE',
  'CUFF', 'CULL', 'CULT', 'CURE', 'CURL', 'CUTE', 'DAME', 'DAMP',
  'DARE', 'DARK', 'DARN', 'DART', 'DASH', 'DATE', 'DAWN', 'DAYS',
  'DEAD', 'DEAL', 'DEAN', 'DEAR', 'DEBT', 'DECK', 'DEED', 'DEEM',
  'DEEP', 'DEER', 'DELL', 'DEMO', 'DENT', 'DENY', 'DESK', 'DIAL',
  'DICE', 'DIED', 'DIET', 'DIME', 'DINE', 'DING', 'DIRT', 'DISH',
  'DIVE', 'DOCK', 'DOES', 'DOGS', 'DOLL', 'DOME', 'DONE', 'DOOR',
  'DOSE', 'DOVE', 'DOWN', 'DRAG', 'DRAW', 'DREW', 'DRIP', 'DROP',
  'DRUM', 'DUCK', 'DUCT', 'DUDE', 'DUEL', 'DUES', 'DUKE', 'DULL',
  'DUMB', 'DUMP', 'DUST', 'DUTY', 'EACH', 'EARN', 'EASE', 'EAST',
  'EASY', 'ECHO', 'EDGE', 'EDIT', 'ELSE', 'EMIT', 'ENDS', 'ENVY',
  'EPIC', 'EVEN', 'EVER', 'EXAM', 'EXIT', 'FACE', 'FACT', 'FADE',
  'FAIL', 'FAIR', 'FALL', 'FAME', 'FARM', 'FAST', 'FATE', 'FEAR',
  'FEED', 'FEEL', 'FELL', 'FELT', 'FILE', 'FILL', 'FILM', 'FIND',
  'FINE', 'FIRE', 'FIRM', 'FISH', 'FIVE', 'FLAG', 'FLAT', 'FLEE',
  'FLIP', 'FLOW', 'FOAM', 'FOLD', 'FOLK', 'FOND', 'FONT', 'FOOD',
  'FOOL', 'FOOT', 'FORD', 'FORE', 'FORK', 'FORM', 'FORT', 'FOUR',
  'FOWL', 'FREE', 'FROG', 'FROM', 'FUEL', 'FULL', 'FUND', 'GAIN',
  'GALE', 'GAME', 'GANG', 'GATE', 'GAVE', 'GEAR', 'GENE', 'GENT',
  'GIFT', 'GIRL', 'GIVE', 'GLAD', 'GLEE', 'GLEN', 'GLOW', 'GLUE',
  'GOAL', 'GOAT', 'GOLD', 'GOLF', 'GONE', 'GOOD', 'GOWN', 'GRAB',
  'GRAD', 'GRAM', 'GRAY', 'GREW', 'GREY', 'GRID', 'GRIM', 'GRIN',
  'GRIP', 'GRIT', 'GROW', 'GULF', 'GUST', 'HAIL', 'HAIR', 'HALF',
  'HALL', 'HAND', 'HANG', 'HARD', 'HARM', 'HARP', 'HATE', 'HAUL',
  'HAVE', 'HAWK', 'HAZE', 'HEAD', 'HEAL', 'HEAP', 'HEAR', 'HEAT',
  'HEEL', 'HELD', 'HELL', 'HELP', 'HERB', 'HERD', 'HERE', 'HERO',
  'HERS', 'HIDE', 'HIGH', 'HIKE', 'HILL', 'HINT', 'HIRE', 'HOLD',
  'HOLE', 'HOLY', 'HOME', 'HONE', 'HOOD', 'HOOK', 'HOOP', 'HOPE',
  'HORN', 'HOSE', 'HOST', 'HOUR', 'HUGE', 'HULL', 'HUNT', 'HURL',
  'HURT', 'HUSH', 'ICON', 'IDEA', 'IDLE', 'INCH', 'INTO', 'IONS',
  'IRON', 'ISLE', 'ITEM', 'JAIL', 'JAZZ', 'JEAN', 'JEEP', 'JERK',
  'JETS', 'JOIN', 'JOKE', 'JOLT', 'JULY', 'JUMP', 'JUNE', 'JUNK',
  'JURY', 'JUST', 'KEEN', 'KEEP', 'KEPT', 'KICK', 'KIDS', 'KILL',
  'KIND', 'KING', 'KISS', 'KITE', 'KNEE', 'KNEW', 'KNIT', 'KNOB',
  'KNOW', 'LACE', 'LACK', 'LADY', 'LAKE', 'LAMB', 'LAMP', 'LAND',
  'LANE', 'LAST', 'LATE', 'LAWN', 'LAZY', 'LEAD', 'LEAF', 'LEAK',
  'LEAN', 'LEAP', 'LEFT', 'LEND', 'LENS', 'LENT', 'LESS', 'LICK',
  'LIFE', 'LIFT', 'LIKE', 'LILY', 'LIME', 'LINE', 'LINK', 'LION',
  'LIPS', 'LIST', 'LIVE', 'LOAD', 'LOAF', 'LOAN', 'LOCK', 'LOFT',
  'LONE', 'LONG', 'LOOK', 'LOOM', 'LOOP', 'LORD', 'LOSE', 'LOSS',
  'LOST', 'LOUD', 'LOVE', 'LUCK', 'LUMP', 'LUNG', 'LURE', 'LUSH',
  'MADE', 'MAIL', 'MAIN', 'MAKE', 'MALE', 'MALL', 'MAMA', 'MANY',
  'MAPS', 'MARE', 'MARK', 'MARS', 'MART', 'MASS', 'MAST', 'MATE',
  'MATH', 'MEAL', 'MEAN', 'MEAT', 'MEET', 'MELT', 'MEND', 'MENU',
  'MERE', 'MESS', 'MICE', 'MILD', 'MILE', 'MILK', 'MILL', 'MIND',
  'MINE', 'MINT', 'MIRE', 'MISS', 'MIST', 'MODE', 'MOLD', 'MOLE',
  'MONK', 'MOOD', 'MOON', 'MOOR', 'MORE', 'MOST', 'MOTH', 'MOVE',
  'MUCH', 'MULE', 'MUST', 'MUTE', 'NAIL', 'NAME', 'NAVE', 'NEAR',
  'NEAT', 'NECK', 'NEED', 'NEST', 'NEWS', 'NEXT', 'NICE', 'NICK',
  'NINE', 'NODE', 'NONE', 'NOON', 'NORM', 'NOSE', 'NOTE', 'NOUN',
  'NOVA', 'NULL', 'NUMB', 'OAKS', 'OARS', 'OATH', 'OBEY', 'ODDS',
  'ODOR', 'OMEN', 'OMIT', 'ONCE', 'ONES', 'ONLY', 'ONTO', 'OPEN',
  'ORAL', 'OURS', 'OVAL', 'OVEN', 'OVER', 'OWLS', 'OWNS', 'PACE',
  'PACK', 'PACT', 'PAGE', 'PAID', 'PAIL', 'PAIN', 'PAIR', 'PALE',
  'PALM', 'PANE', 'PANG', 'PANS', 'PANT', 'PARK', 'PART', 'PASS',
  'PAST', 'PATH', 'PAVE', 'PAWN', 'PEAK', 'PEAR', 'PECK', 'PEEK',
  'PEEL', 'PEEP', 'PEER', 'PELT', 'PEND', 'PENS', 'PEPS', 'PERK',
  'PEST', 'PETS', 'PICK', 'PIER', 'PIGS', 'PILE', 'PILL', 'PINE',
  'PING', 'PINK', 'PINT', 'PIPE', 'PITY', 'PLAN', 'PLAY', 'PLEA',
  'PLOD', 'PLOT', 'PLOW', 'PLUG', 'PLUM', 'PLUS', 'PODS', 'POEM',
  'POET', 'POKE', 'POLE', 'POLL', 'POND', 'PONY', 'POOL', 'POOR',
  'POPE', 'PORE', 'PORK', 'PORT', 'POSE', 'POST', 'POTS', 'POUR',
  'POUT', 'PRAY', 'PULL', 'PUMP', 'PURE', 'PUSH', 'QUIT', 'QUIZ',
  'RACE', 'RAIL', 'RAIN', 'RANK', 'RARE', 'RATE', 'READ', 'REAL',
  'RELY', 'RENT', 'REST', 'RICE', 'RICH', 'RIDE', 'RING', 'RISE',
  'RISK', 'ROAD', 'ROCK', 'ROLE', 'ROLL', 'ROOF', 'ROOM', 'ROOT',
  'ROPE', 'ROSE', 'RUDE', 'RULE', 'RUSH', 'SAFE', 'SAIL', 'SALE',
  'SALT', 'SAME', 'SAND', 'SAVE', 'SEAT', 'SEED', 'SEEK', 'SEEM',
  'SELF', 'SELL', 'SEND', 'SHIP', 'SHOE', 'SHOT', 'SHOW', 'SHUT',
  'SICK', 'SIDE', 'SIGH', 'SIGN', 'SILK', 'SING', 'SINK', 'SITE',
  'SIZE', 'SKIN', 'SLIP', 'SLOW', 'SNAP', 'SNOW', 'SOCK', 'SOFT',
  'SOIL', 'SOME', 'SONG', 'SOON', 'SORT', 'SOUL', 'SOUP', 'SPIN',
  'SPOT', 'STAR', 'STAY', 'STEM', 'STEP', 'STOP', 'SUCH', 'SUIT',
  'SURE', 'SWIM', 'TAIL', 'TAKE', 'TALE', 'TALK', 'TALL', 'TANK',
  'TAPE', 'TASK', 'TEAM', 'TEAR', 'TEEN', 'TELL', 'TEND', 'TERM',
  'TEST', 'TEXT', 'THAN', 'THAT', 'THEM', 'THEN', 'THEY', 'THIN',
  'THIS', 'THUS', 'TIDE', 'TIME', 'TINY', 'TIRE', 'TONE', 'TOOL',
  'TOSS', 'TOUR', 'TOWN', 'TREE', 'TRIP', 'TRUE', 'TUBE', 'TUNE',
  'TURN', 'TWIN', 'TYPE', 'UGLY', 'UNIT', 'UPON', 'URGE', 'USED',
  'USER', 'VARY', 'VAST', 'VERY', 'VIEW', 'VOTE', 'WAGE', 'WAIT',
  'WAKE', 'WALK', 'WALL', 'WANT', 'WARM', 'WARN', 'WASH', 'WAVE',
  'WEAK', 'WEAR', 'WEEK', 'WELL', 'WEST', 'WHAT', 'WHEN', 'WHOM',
  'WIDE', 'WIFE', 'WILD', 'WILL', 'WIND', 'WINE', 'WING', 'WIPE',
  'WIRE', 'WISE', 'WISH', 'WITH', 'WOLF', 'WOOD', 'WORD', 'WORK',
  'WRAP', 'YARD', 'YEAH', 'YEAR', 'YOUR', 'ZONE',
];

// 5-letter words
const WORDS_5 = [
  'ABOUT', 'ABOVE', 'ABUSE', 'ACTOR', 'ACUTE', 'ADAPT', 'ADMIT', 'ADOPT',
  'ADORE', 'ADULT', 'AFTER', 'AGAIN', 'AGENT', 'AGREE', 'AHEAD', 'ALARM',
  'ALBUM', 'ALERT', 'ALIEN', 'ALIGN', 'ALIKE', 'ALIVE', 'ALLEY', 'ALLOW',
  'ALONE', 'ALONG', 'ALOUD', 'ALPHA', 'ALTAR', 'ALTER', 'AMBER', 'AMEND',
  'AMONG', 'AMUSE', 'ANGEL', 'ANGER', 'ANGLE', 'ANGRY', 'ANKLE', 'APART',
  'APPLE', 'APPLY', 'APRON', 'ARENA', 'ARGUE', 'ARISE', 'ARMOR', 'AROMA',
  'ARROW', 'ARSON', 'ASHES', 'ASIDE', 'ASSET', 'ATLAS', 'ATTIC', 'AUDIO',
  'AUDIT', 'AVOID', 'AWAKE', 'AWARD', 'AWARE', 'AWFUL', 'BADGE', 'BADLY',
  'BAGEL', 'BAKER', 'BASIC', 'BASIL', 'BASIN', 'BASIS', 'BEACH', 'BEARD',
  'BEAST', 'BEGAN', 'BEGIN', 'BEING', 'BELOW', 'BENCH', 'BERRY', 'BIBLE',
  'BIRTH', 'BLACK', 'BLADE', 'BLAME', 'BLANK', 'BLAST', 'BLEED', 'BLEND',
  'BLESS', 'BLIND', 'BLOCK', 'BLOOD', 'BLOOM', 'BOARD', 'BOAST', 'BONUS',
  'BOOST', 'BOUND', 'BRAIN', 'BRAND', 'BRAVE', 'BREAD', 'BREAK', 'BRICK',
  'BRIDE', 'BRIEF', 'BRING', 'BRISK', 'BROAD', 'BROKE', 'BROOK', 'BROOM',
  'BROWN', 'BRUSH', 'BUILD', 'BULLY', 'BUNCH', 'BURST', 'BUYER', 'CABIN',
  'CABLE', 'CANAL', 'CANDY', 'CARGO', 'CARRY', 'CATCH', 'CAUSE', 'CHAIN',
  'CHAIR', 'CHAOS', 'CHARM', 'CHART', 'CHASE', 'CHEAP', 'CHECK', 'CHESS',
  'CHEST', 'CHIEF', 'CHILD', 'CHILL', 'CIVIL', 'CLAIM', 'CLASS', 'CLEAN',
  'CLEAR', 'CLERK', 'CLICK', 'CLIFF', 'CLIMB', 'CLOCK', 'CLOSE', 'CLOTH',
  'CLOUD', 'COACH', 'COAST', 'COLOR', 'COMIC', 'COUCH', 'COULD', 'COUNT',
  'COURT', 'COVER', 'CRACK', 'CRAFT', 'CRASH', 'CRAZY', 'CREAM', 'CREEK',
  'CRIME', 'CROSS', 'CROWD', 'CRUEL', 'CRUSH', 'CURVE', 'CYCLE', 'DAILY',
  'DAIRY', 'DANCE', 'DELAY', 'DEPTH', 'DIARY', 'DOUBT', 'DOZEN', 'DRAFT',
  'DRAMA', 'DREAM', 'DRESS', 'DRINK', 'DRIVE', 'EAGER', 'EARLY', 'EARTH',
  'EIGHT', 'ELBOW', 'ELDER', 'ELECT', 'EMPTY', 'ENEMY', 'ENJOY', 'ENTER',
  'ENTRY', 'EQUAL', 'ERROR', 'ESSAY', 'EVENT', 'EVERY', 'EXACT', 'EXIST',
  'EXTRA', 'FAITH', 'FALSE', 'FANCY', 'FAULT', 'FAVOR', 'FENCE', 'FIELD',
  'FIFTH', 'FIFTY', 'FIGHT', 'FINAL', 'FIRST', 'FLAME', 'FLASH', 'FLEET',
  'FLESH', 'FLOAT', 'FLOOD', 'FLOOR', 'FLOUR', 'FOCUS', 'FORCE', 'FORTH',
  'FOUND', 'FRAME', 'FRESH', 'FRONT', 'FRUIT', 'FUNNY', 'GHOST', 'GIANT',
  'GIVEN', 'GLASS', 'GLORY', 'GLOVE', 'GRACE', 'GRADE', 'GRAIN', 'GRAND',
  'GRANT', 'GRAPE', 'GRAPH', 'GRASP', 'GRASS', 'GRAVE', 'GREAT', 'GREEN',
  'GREET', 'GRIEF', 'GROUP', 'GUARD', 'GUESS', 'GUEST', 'GUIDE', 'GUILT',
  'HABIT', 'HAPPY', 'HARSH', 'HEART', 'HEAVY', 'HELLO', 'HONEY', 'HONOR',
  'HORSE', 'HOTEL', 'HOUSE', 'HUMAN', 'HUMOR', 'HURRY', 'IMAGE', 'IMPLY',
  'INDEX', 'INNER', 'ISSUE', 'JEANS', 'JEWEL', 'JOINT', 'JUDGE', 'JUICE',
  'KNIFE', 'KNOCK', 'LABEL', 'LABOR', 'LARGE', 'LATER', 'LAUGH', 'LAYER',
  'LEARN', 'LEAST', 'LEAVE', 'LEGAL', 'LEMON', 'LEVEL', 'LIGHT', 'LIMIT',
  'LOCAL', 'LOOSE', 'LOVER', 'LOWER', 'LUNCH', 'MAGIC', 'MAJOR', 'MARCH',
  'MARRY', 'MATCH', 'MAYBE', 'MAYOR', 'MEDIA', 'METAL', 'MIGHT', 'MINOR',
  'MINUS', 'MODEL', 'MONEY', 'MONTH', 'MOOSE', 'MORAL', 'MOTOR', 'MOUNT',
  'MOUSE', 'MOUTH', 'MOVIE', 'MUSIC', 'NAKED', 'NERVE', 'NEVER', 'NEWLY',
  'NIGHT', 'NOBLE', 'NOISE', 'NORTH', 'NOVEL', 'NURSE', 'OCCUR', 'OCEAN',
  'OFFER', 'OFTEN', 'ONION', 'ORDER', 'ORGAN', 'OTHER', 'OUGHT', 'OUTER',
  'OWNER', 'PAINT', 'PANEL', 'PANIC', 'PAPER', 'PARTY', 'PATCH', 'PAUSE',
  'PEACE', 'PHASE', 'PHONE', 'PHOTO', 'PIANO', 'PIECE', 'PILOT', 'PITCH',
  'PLACE', 'PLANE', 'PLANT', 'PLATE', 'POINT', 'POUND', 'POWER', 'PRESS',
  'PRICE', 'PRIDE', 'PRIME', 'PRINT', 'PRIOR', 'PRIZE', 'PROOF', 'PROUD',
  'PROVE', 'PUNCH', 'QUICK', 'QUIET', 'QUITE', 'QUOTE', 'RADIO', 'RAISE',
  'RANGE', 'RAPID', 'RATIO', 'REACH', 'REACT', 'READY', 'RELAX', 'REPLY',
  'RIGHT', 'RIVER', 'ROUGH', 'ROUND', 'ROUTE', 'ROYAL', 'RURAL', 'SALAD',
  'SAUCE', 'SCALE', 'SCENE', 'SCOPE', 'SCORE', 'SCRAP', 'SEIZE', 'SENSE',
  'SERVE', 'SEVEN', 'SHADE', 'SHAKE', 'SHALL', 'SHAPE', 'SHARE', 'SHARP',
  'SHEET', 'SHELF', 'SHELL', 'SHIFT', 'SHINE', 'SHIRT', 'SHOCK', 'SHOOT',
  'SHORE', 'SHORT', 'SHOUT', 'SIGHT', 'SILLY', 'SINCE', 'SKILL', 'SKIRT',
  'SLEEP', 'SLICE', 'SLIDE', 'SMALL', 'SMART', 'SMELL', 'SMILE', 'SMOKE',
  'SNAKE', 'SOLAR', 'SOLID', 'SOLVE', 'SORRY', 'SOUND', 'SOUTH', 'SPACE',
  'SPARE', 'SPEAK', 'SPEED', 'SPELL', 'SPEND', 'SPILL', 'SPITE', 'SPOKE',
  'SPORT', 'STAFF', 'STAGE', 'STAND', 'STARE', 'START', 'STATE', 'STEAK',
  'STEAL', 'STEEL', 'STEEP', 'STEER', 'STICK', 'STILL', 'STOCK', 'STONE',
  'STORE', 'STORM', 'STORY', 'STOVE', 'STRIP', 'STUDY', 'STUFF', 'STYLE',
  'SUGAR', 'SUPER', 'SWEAR', 'SWEET', 'SWING', 'TABLE', 'TASTE', 'TEACH',
  'TERMS', 'THANK', 'THEIR', 'THEME', 'THERE', 'THESE', 'THICK', 'THING',
  'THINK', 'THIRD', 'THOSE', 'THREE', 'THROW', 'THUMB', 'TIGER', 'TIGHT',
  'TIMER', 'TIRED', 'TITLE', 'TODAY', 'TOOTH', 'TOPIC', 'TOTAL', 'TOUCH',
  'TOUGH', 'TOWER', 'TRACE', 'TRACK', 'TRADE', 'TRAIL', 'TRAIN', 'TREAT',
  'TREND', 'TRIAL', 'TRIBE', 'TRICK', 'TROOP', 'TRUCK', 'TRULY', 'TRUST',
  'TRUTH', 'TWICE', 'UNCLE', 'UNDER', 'UNION', 'UNTIL', 'UPPER', 'UPSET',
  'URBAN', 'USUAL', 'VALUE', 'VIDEO', 'VIRUS', 'VISIT', 'VITAL', 'VOICE',
  'VOTER', 'WASTE', 'WATCH', 'WATER', 'WEIGH', 'WEIRD', 'WHEEL', 'WHERE',
  'WHICH', 'WHILE', 'WHITE', 'WHOLE', 'WHOSE', 'WOMAN', 'WORKS', 'WORLD',
  'WORRY', 'WORTH', 'WOULD', 'WOUND', 'WRITE', 'WRONG', 'YIELD', 'YOUNG',
  'YOURS', 'YOUTH',
];

// 6-letter words
const WORDS_6 = [
  'ABROAD', 'ABSENT', 'ABSORB', 'ACCENT', 'ACCEPT', 'ACCESS', 'ACCUSE', 'ACROSS',
  'ACTION', 'ACTIVE', 'ACTUAL', 'ADVICE', 'ADVISE', 'AFFAIR', 'AFFECT', 'AFFORD',
  'AFRAID', 'AGENCY', 'AGENDA', 'AGREED', 'ALMOST', 'ALWAYS', 'AMOUNT', 'ANIMAL',
  'ANNUAL', 'ANSWER', 'ANYONE', 'APPEAL', 'APPEAR', 'ARCHER', 'AROUND', 'ARRIVE',
  'ARTIST', 'ASLEEP', 'ASPECT', 'ASSIGN', 'ASSIST', 'ASSUME', 'ATTACH', 'ATTACK',
  'ATTEND', 'ATTIRE', 'AUNTIE', 'AUTHOR', 'AUTUMN', 'AVENUE', 'AWAKEN', 'BANANA',
  'BANKER', 'BANNER', 'BASKET', 'BATTLE', 'BEAUTY', 'BECOME', 'BEFORE', 'BEHALF',
  'BEHAVE', 'BEHIND', 'BELIEF', 'BELONG', 'BESIDE', 'BETTER', 'BEYOND', 'BITTER',
  'BOLDLY', 'BORDER', 'BORING', 'BORROW', 'BOTTLE', 'BOTTOM', 'BOUNCE', 'BRANCH',
  'BREATH', 'BRIDGE', 'BRIGHT', 'BROKEN', 'BRONZE', 'BUBBLE', 'BUCKET', 'BUDGET',
  'BULLET', 'BURDEN', 'BURGER', 'BUTTER', 'BUTTON', 'CAMERA', 'CAMPUS', 'CANCER',
  'CANDLE', 'CANVAS', 'CARBON', 'CAREER', 'CARPET', 'CASTLE', 'CASUAL', 'CATTLE',
  'CENTER', 'CHANCE', 'CHANGE', 'CHARGE', 'CHEESE', 'CHOICE', 'CHOOSE', 'CHURCH',
  'CIRCLE', 'CLEVER', 'CLIENT', 'CLINIC', 'COFFEE', 'COLONY', 'COLUMN', 'COMBAT',
  'COMEDY', 'COMMON', 'COOKIE', 'CORNER', 'COTTON', 'COUNTY', 'COUPLE', 'COURSE',
  'CREATE', 'CREDIT', 'CRISIS', 'CRITIC', 'CUSTOM', 'DAMAGE', 'DANGER', 'DEBATE',
  'DECADE', 'DECIDE', 'DEFEAT', 'DEFEND', 'DEFINE', 'DEGREE', 'DEMAND', 'DEPEND',
  'DEPUTY', 'DERIVE', 'DESERT', 'DESIGN', 'DESIRE', 'DETAIL', 'DETECT', 'DEVICE',
  'DEVOTE', 'DIFFER', 'DINNER', 'DIRECT', 'DIVIDE', 'DOCTOR', 'DOLLAR', 'DOMAIN',
  'DOUBLE', 'DRAGON', 'DRIVER', 'DURING', 'EASILY', 'EDITOR', 'EFFECT', 'EFFORT',
  'EITHER', 'EMPLOY', 'ENABLE', 'ENERGY', 'ENGAGE', 'ENGINE', 'ENOUGH', 'ENSURE',
  'ENTIRE', 'ESCAPE', 'ESTATE', 'ETHICS', 'ETHNIC', 'EXCEED', 'EXCEPT', 'EXCITE',
  'EXCUSE', 'EXPAND', 'EXPECT', 'EXPERT', 'EXPORT', 'EXPOSE', 'EXTEND', 'EXTENT',
  'FACTOR', 'FAMILY', 'FAMOUS', 'FATHER', 'FELLOW', 'FEMALE', 'FIERCE', 'FIGURE',
  'FINGER', 'FINISH', 'FLAVOR', 'FLIGHT', 'FLOWER', 'FOLLOW', 'FOREST', 'FORGET',
  'FORMAL', 'FORMER', 'FOURTH', 'FREEZE', 'FRENCH', 'FRIEND', 'FUTURE', 'GALAXY',
  'GARAGE', 'GARDEN', 'GATHER', 'GENIUS', 'GENTLE', 'GLANCE', 'GLOBAL', 'GOLDEN',
  'GROUND', 'GROWTH', 'GUITAR', 'HANDLE', 'HAPPEN', 'HARBOR', 'HAZARD', 'HEALTH',
  'HEAVEN', 'HEIGHT', 'HELMET', 'HIDDEN', 'HOLLOW', 'HONEST', 'IGNORE', 'IMPACT',
  'IMPOSE', 'INCOME', 'INDEED', 'INFORM', 'INJURY', 'INSIDE', 'INSIST', 'INTEND',
  'INVENT', 'INVEST', 'INVITE', 'ISLAND', 'ITSELF', 'JACKET', 'JUNIOR', 'LADDER',
  'LATTER', 'LAUNCH', 'LEADER', 'LEAGUE', 'LEGEND', 'LENGTH', 'LESSON', 'LETTER',
  'LIKELY', 'LIQUID', 'LISTEN', 'LITTLE', 'LOCATE', 'LOVELY', 'MANAGE', 'MANNER',
  'MARGIN', 'MARINE', 'MARKET', 'MASTER', 'MATTER', 'MEDIUM', 'MEMBER', 'MEMORY',
  'MENTAL', 'METHOD', 'MIDDLE', 'MINUTE', 'MIRROR', 'MODERN', 'MODEST', 'MOMENT',
  'MOSTLY', 'MOTHER', 'MOTION', 'MURDER', 'MUSCLE', 'MUSEUM', 'MUTUAL', 'MYSELF',
  'NARROW', 'NATION', 'NATIVE', 'NATURE', 'NEARLY', 'NOBODY', 'NORMAL', 'NOTICE',
  'NOTION', 'NUMBER', 'OBJECT', 'OBTAIN', 'OCCUPY', 'OFFICE', 'OPTION', 'ORANGE',
  'ORIGIN', 'OUTFIT', 'OUTPUT', 'PALACE', 'PARENT', 'PEANUT', 'PENCIL', 'PEOPLE',
  'PEPPER', 'PERIOD', 'PERMIT', 'PERSON', 'PHRASE', 'PLANET', 'PLAYER', 'PLEASE',
  'PLENTY', 'POCKET', 'POETRY', 'POLICE', 'POLICY', 'POTATO', 'POWDER', 'PRAISE',
  'PRAYER', 'PREFER', 'PRETTY', 'PRIEST', 'PRISON', 'PROFIT', 'PROMPT', 'PROPER',
  'PUBLIC', 'PUNISH', 'PURSUE', 'RATHER', 'RATING', 'READER', 'REALLY', 'REASON',
  'RECALL', 'RECENT', 'RECIPE', 'RECORD', 'REDUCE', 'REFORM', 'REFUSE', 'REGARD',
  'REGION', 'REJECT', 'RELATE', 'RELIEF', 'REMAIN', 'REMIND', 'REMOTE', 'REMOVE',
  'REPAIR', 'REPEAT', 'REPORT', 'RESCUE', 'RESIST', 'RESORT', 'RESULT', 'RETAIN',
  'RETIRE', 'RETURN', 'REVEAL', 'REVIEW', 'REWARD', 'ROCKET', 'SACRED', 'SALARY',
  'SAMPLE', 'SAVING', 'SCARED', 'SCHEME', 'SCHOOL', 'SCREAM', 'SCREEN', 'SCRIPT',
  'SEARCH', 'SEASON', 'SECOND', 'SECRET', 'SECTOR', 'SECURE', 'SELECT', 'SENIOR',
  'SERIES', 'SETTLE', 'SEVERE', 'SEXUAL', 'SHADOW', 'SHOULD', 'SHOWER', 'SIGNAL',
  'SILENT', 'SILVER', 'SIMPLE', 'SIMPLY', 'SINGER', 'SINGLE', 'SISTER', 'SLIGHT',
  'SLOWLY', 'SMOOTH', 'SOCCER', 'SOCIAL', 'SOURCE', 'SPEECH', 'SPHERE', 'SPIRIT',
  'SPREAD', 'SPRING', 'SQUARE', 'STABLE', 'STATUS', 'STEADY', 'STREAM', 'STREET',
  'STRESS', 'STRICT', 'STRIKE', 'STRING', 'STROKE', 'STRONG', 'STUDIO', 'STUPID',
  'SUBMIT', 'SUBURB', 'SUDDEN', 'SUFFER', 'SUMMER', 'SUPPLY', 'SURELY', 'SURVEY',
  'SWITCH', 'SYMBOL', 'SYSTEM', 'TACTIC', 'TALENT', 'TARGET', 'TENNIS', 'TERROR',
  'THANKS', 'THEORY', 'THIRTY', 'THOUGH', 'THREAT', 'THROAT', 'TICKET', 'TISSUE',
  'TOMATO', 'TONGUE', 'TOWARD', 'TRAVEL', 'TUNNEL', 'TWELVE', 'TWENTY', 'UNABLE',
  'UNIQUE', 'UNITED', 'UNLESS', 'UNLIKE', 'USEFUL', 'VALLEY', 'VERBAL', 'VESSEL',
  'VICTIM', 'VISION', 'VISUAL', 'VOLUME', 'WANDER', 'WEALTH', 'WEAPON', 'WEEKLY',
  'WEIGHT', 'WIDELY', 'WINDOW', 'WINNER', 'WINTER', 'WISDOM', 'WITHIN', 'WONDER',
  'WOODEN', 'WORKER', 'WRITER', 'YELLOW',
];

// 7-letter words
const WORDS_7 = [
  'ABILITY', 'ACADEMY', 'ACHIEVE', 'ACQUIRE', 'ADDRESS', 'AIRPORT', 'ALCOHOL', 'ALLOWED',
  'ALREADY', 'AMAZING', 'AMONGST', 'ANALYZE', 'ANCIENT', 'ANOTHER', 'ANXIETY', 'ANXIOUS',
  'ANYBODY', 'ANYMORE', 'APPEARS', 'ARRANGE', 'ARRIVAL', 'ARTICLE', 'ASHAMED', 'ATTEMPT',
  'AVERAGE', 'BALANCE', 'BECAUSE', 'BEDROOM', 'BELIEVE', 'BENEFIT', 'BETWEEN', 'BIGGEST',
  'BILLION', 'BIOLOGY', 'BLANKET', 'BROTHER', 'BUFFALO', 'CAPABLE', 'CAPITAL', 'CAPTAIN',
  'CAREFUL', 'CARRIER', 'CAUTION', 'CEILING', 'CENTRAL', 'CENTURY', 'CERTAIN', 'CHANNEL',
  'CHAPTER', 'CHARITY', 'CHICKEN', 'CITIZEN', 'CLASSIC', 'CLEARLY', 'CLIMATE', 'CLOTHES',
  'COLLEGE', 'COLOURS', 'COMFORT', 'COMMAND', 'COMMENT', 'COMPANY', 'COMPARE', 'COMPETE',
  'COMPLEX', 'COMPOSE', 'CONCEPT', 'CONCERN', 'CONCERT', 'CONDUCT', 'CONFIRM', 'CONFUSE',
  'CONNECT', 'CONSENT', 'CONSIST', 'CONTACT', 'CONTAIN', 'CONTENT', 'CONTEST', 'CONTEXT',
  'CONTROL', 'CONVERT', 'CORRECT', 'COUNTER', 'COUNTRY', 'COURAGE', 'CRUCIAL', 'CULTURE',
  'CURIOUS', 'CURRENT', 'CURTAIN', 'DEALING', 'DECLARE', 'DECLINE', 'DEFENSE', 'DELIVER',
  'DEPOSIT', 'DESPITE', 'DESTINY', 'DEVELOP', 'DIGITAL', 'DISABLE', 'DISCUSS', 'DISEASE',
  'DISPLAY', 'DRAWING', 'EASTERN', 'ECONOMY', 'ELEGANT', 'ELEMENT', 'EMOTION', 'ENGLISH',
  'EPISODE', 'EVENING', 'EXACTLY', 'EXAMINE', 'EXAMPLE', 'EXHAUST', 'EXHIBIT', 'EXPENSE',
  'EXPLAIN', 'EXPLODE', 'EXPRESS', 'EXTREME', 'FACTORY', 'FAILURE', 'FASHION', 'FEATHER',
  'FEATURE', 'FEDERAL', 'FEELING', 'FICTION', 'FIFTEEN', 'FINANCE', 'FOREIGN', 'FORTUNE',
  'FORWARD', 'FREEDOM', 'GALLERY', 'GENERAL', 'GENUINE', 'GESTURE', 'GROCERY', 'HARVEST',
  'HERSELF', 'HIGHWAY', 'HISTORY', 'HOLIDAY', 'HUSBAND', 'ILLNESS', 'IMAGINE', 'IMPRESS',
  'IMPROVE', 'INCLUDE', 'INITIAL', 'INQUIRY', 'INSIGHT', 'INSPIRE', 'INSTALL', 'INSTEAD',
  'INTENSE', 'INVOLVE', 'JOURNAL', 'JOURNEY', 'JUSTICE', 'JUSTIFY', 'KITCHEN', 'LARGELY',
  'LAWSUIT', 'LEATHER', 'LECTURE', 'LIBERAL', 'LIBERTY', 'LIBRARY', 'LICENSE', 'MACHINE',
  'MARRIED', 'MEANING', 'MEASURE', 'MEDICAL', 'MEETING', 'MENTION', 'MESSAGE', 'MIRACLE',
  'MISSION', 'MISTAKE', 'MONITOR', 'MORNING', 'MYSTERY', 'NATURAL', 'NEITHER', 'NETWORK',
  'NEUTRAL', 'NOTHING', 'NUCLEAR', 'OBSERVE', 'OBVIOUS', 'OFFENSE', 'OFFICER', 'ONGOING',
  'OPERATE', 'OPINION', 'OUTCOME', 'OUTLINE', 'OUTSIDE', 'OVERALL', 'PACKAGE', 'PARKING',
  'PASSAGE', 'PASSION', 'PATIENT', 'PATTERN', 'PAYMENT', 'PENALTY', 'PERCENT', 'PERFECT',
  'PERFORM', 'PERHAPS', 'PICTURE', 'PLASTIC', 'POPULAR', 'PORTION', 'POSSESS', 'POVERTY',
  'PREDICT', 'PREPARE', 'PRESENT', 'PRETEND', 'PREVENT', 'PRIMARY', 'PRIVATE', 'PROBLEM',
  'PROCEED', 'PROCESS', 'PRODUCE', 'PRODUCT', 'PROFILE', 'PROGRAM', 'PROJECT', 'PROMISE',
  'PROMOTE', 'PROPOSE', 'PROTECT', 'PROTEIN', 'PROTEST', 'PROVIDE', 'PURPOSE', 'QUALITY',
  'QUARTER', 'QUICKLY', 'QUIETLY', 'RAPIDLY', 'READING', 'REALITY', 'REALIZE', 'RECEIVE',
  'RECOVER', 'REFLECT', 'REGULAR', 'RELEASE', 'REPLACE', 'REQUEST', 'REQUIRE', 'RESERVE',
  'RESOLVE', 'RESPECT', 'RESPOND', 'RESTORE', 'REVENUE', 'ROUGHLY', 'ROUTINE', 'RUNNING',
  'RUSSIAN', 'SCANDAL', 'SCIENCE', 'SECTION', 'SEGMENT', 'SERIOUS', 'SERVICE', 'SESSION',
  'SETTING', 'SEVERAL', 'SHELTER', 'SILENCE', 'SIMILAR', 'SOCIETY', 'SOLDIER', 'SOMEONE',
  'SPEAKER', 'SPECIAL', 'SPECIES', 'SQUEEZE', 'STATION', 'STOMACH', 'STRANGE', 'STRETCH',
  'STUDENT', 'SUBJECT', 'SUCCEED', 'SUCCESS', 'SUGGEST', 'SUICIDE', 'SUPPORT', 'SUPPOSE',
  'SUPREME', 'SURFACE', 'SURGERY', 'SURVIVE', 'SUSPECT', 'SUSTAIN', 'SYMPTOM', 'TEACHER',
  'TENSION', 'THEATER', 'THERAPY', 'THOUGHT', 'THROUGH', 'TOBACCO', 'TONIGHT', 'TOTALLY',
  'TOURIST', 'TOWARDS', 'TRAFFIC', 'TROUBLE', 'TUESDAY', 'TYPICAL', 'UNIFORM', 'UNKNOWN',
  'USUALLY', 'UTILITY', 'VARIOUS', 'VEHICLE', 'VENTURE', 'VERSION', 'VETERAN', 'VICTORY',
  'VILLAGE', 'VISIBLE', 'VISITOR', 'WARNING', 'WEALTHY', 'WEATHER', 'WEDDING', 'WEEKEND',
  'WELCOME', 'WELFARE', 'WESTERN', 'WHEREAS', 'WHETHER', 'WHISPER', 'WILLING', 'WITHOUT',
  'WITNESS', 'WORKING', 'WORRIED', 'WRITING',
];

/** The whole dictionary as one Set, for O(1) lookups. */
export const DICTIONARY = new Set([
  ...WORDS_3, ...WORDS_4, ...WORDS_5, ...WORDS_6, ...WORDS_7,
]);

/** Bucket counts, for the dictionary checker. */
export const DICTIONARY_COUNTS = {
  3: WORDS_3.length,
  4: WORDS_4.length,
  5: WORDS_5.length,
  6: WORDS_6.length,
  7: WORDS_7.length,
};

/**
 * Is `word` (already uppercased) a valid dictionary word?
 * Accepts the word itself, or a plural made by adding S to a listed word.
 */
export function isValidWord(word) {
  if (word.length < CONFIG.MIN_WORD_LEN || word.length > CONFIG.MAX_WORD_LEN) return false;
  if (DICTIONARY.has(word)) return true;
  if (word.endsWith('S')) {
    const stem = word.slice(0, -1);
    if (stem.length >= CONFIG.MIN_WORD_LEN && DICTIONARY.has(stem)) return true;
  }
  return false;
}

/** Score for a word at the given combo multiplier (before golden bonus). */
export function wordBaseScore(word, goldenCount) {
  let sum = 0;
  for (const ch of word) sum += CONFIG.LETTER_VALUES[ch] ?? 1;
  const lengthBonus = CONFIG.LENGTH_BONUS[word.length] ?? 1;
  const goldenBonus = 1 + 2 * goldenCount; // each golden letter triples its part
  return Math.round(sum * lengthBonus * goldenBonus);
}

/**
 * Find a word the player could make from the given letters (each letter
 * usable once). Used by the hint: tries the longest words first so the
 * hint is worth taking. Returns the word, or null when nothing is makable.
 */
export function findHintWord(letters) {
  const counts = {};
  for (const ch of letters) counts[ch] = (counts[ch] ?? 0) + 1;
  const canMake = (word) => {
    const need = {};
    for (const ch of word) {
      need[ch] = (need[ch] ?? 0) + 1;
      if (need[ch] > (counts[ch] ?? 0)) return false;
    }
    return true;
  };
  const all = [...DICTIONARY].sort((a, b) => b.length - a.length);
  for (const word of all) {
    if (word.length >= CONFIG.MIN_WORD_LEN && canMake(word)) return word;
  }
  return null;
}
