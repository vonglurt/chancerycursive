/*
  SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
  Quote library for the Words sheets.
  Each collection: { id, name, group, note, flow?, items: [ [text, attribution], ... ] }
  group: the general purpose the list is filed under in the pickers.
  flow: true marks a word list (cities, rivers...): "all" mode runs the
  names along each line instead of one item per line.
  An empty attribution ('') prints no attribution line.
  Write plain text; curly quotes, accents and "&" are converted automatically.
  Scripture uses public-domain translations (King James, Pickthall 1930,
  Legge 1891, Max Muller 1881); "abridged" marks a shortened verse.
  Keep it civil: nothing crude, cruel or political.
*/
window.KIT_QUOTES = [
  { id: 'pangrams', group: 'Practice', name: 'Practice pangrams', note: 'Every letter of the alphabet in one line.', items: [
    ['The quick brown fox jumps over the lazy dog.', 'Pangram'],
    ['Pack my box with five dozen liquor jugs.', 'Pangram'],
    ['Sphinx of black quartz, judge my vow.', 'Pangram'],
    ['How vexingly quick daft zebras jump!', 'Pangram'],
    ['The five boxing wizards jump quickly.', 'Pangram'] ] },

  /* ---------- for an occasion: pieces to letter and give, frame or hang ---------- */
  { id: 'congrats', group: 'For an occasion', name: 'Congratulations', note: 'For cards and certificates: graduations, weddings, new babies, new jobs and retirements.', items: [
    ['Congratulations! You did it.', ''],
    ['Well done is better than well said.', 'Benjamin Franklin, Poor Richard\'s Almanack, 1737'],
    ['Congratulations, graduate. The world is ready for you.', ''],
    ['If one advances confidently in the direction of his dreams, he will meet with a success unexpected in common hours.', 'Henry David Thoreau, Walden, 1854 (abridged)'],
    ['The beginning is the most important part of the work.', 'Plato, The Republic'],
    ['Congratulations on your wedding, and every happiness in the years ahead.', ''],
    ['Two are better than one.', 'Ecclesiastes 4:9'],
    ['Welcome to the world, little one. You are already loved.', ''],
    ['Congratulations on your new home. May it be full of friends.', ''],
    ['Congratulations on the new job. They are lucky to have you.', ''],
    ['Happy retirement. The best is yet to come.', ''],
    ['Happy anniversary, with love for all the years behind you and ahead.', ''],
    ['Happy birthday, and many happy returns of the day.', ''],
    ['Hard work pays off. Bravo!', ''],
    ['With heartfelt congratulations and every good wish.', ''] ] },

  { id: 'welcome', group: 'For an occasion', name: 'Welcome', note: 'For a front door, a guest book, a classroom or a shop window.', items: [
    ['Welcome, friends.', ''],
    ['Enter as strangers, leave as friends.', 'Traditional'],
    ['May all who enter as guests leave as friends.', 'Traditional'],
    ['Peace be to this house.', 'Luke 10:5'],
    ['Be not forgetful to entertain strangers: for thereby some have entertained angels unawares.', 'Hebrews 13:2'],
    ['Mi casa es su casa: my house is your house.', 'Spanish saying'],
    ['Aloha: welcome, with love.', 'Hawaiian greeting'],
    ['Karibu: you are welcome here.', 'Swahili greeting'],
    ['Welcome, Bienvenue, Willkommen, Benvenuti, Bienvenidos.', ''],
    ['Home is where the heart is.', 'Proverb'],
    ['Come in, sit down, stay a while.', ''],
    ['Welcome to our home. Please make yourself comfortable.', ''],
    ['Welcome, new students. Every expert was once a beginner.', ''],
    ['Bless this house and all who enter.', 'Traditional'],
    ['Please wipe your paws.', 'Door sign'] ] },

  { id: 'plaque', group: 'For an occasion', name: 'Plaques and wall pieces', note: 'Good advice worth framing: for a desk, a workshop, a classroom or a hallway.', items: [
    ['This above all: to thine own self be true.', 'William Shakespeare, Hamlet'],
    ['The best way out is always through.', 'Robert Frost, 1914'],
    ['No act of kindness, no matter how small, is ever wasted.', 'Aesop, The Lion and the Mouse'],
    ['Slow and steady wins the race.', 'Aesop, The Tortoise and the Hare'],
    ['Well begun is half done.', 'Aristotle, after a Greek proverb'],
    ['Who is wise? One who learns from every person.', 'Pirkei Avot 4:1'],
    ['Try and leave this world a little better than you found it.', 'Robert Baden-Powell, 1941'],
    ['Knowledge is power.', 'Francis Bacon, 1597'],
    ['Measure twice, cut once.', 'Workshop proverb'],
    ['Bloom where you are planted.', 'Traditional'],
    ['Do the next right thing.', 'Traditional'],
    ['Be kind, for everyone you meet is fighting a hard battle.', 'After Ian Maclaren, 1897'],
    ['Many hands make light work.', 'Proverb'],
    ['Practice makes progress.', 'Classroom saying'],
    ['Anyone can learn calligraphy.', 'Ken Brown'] ] },

  { id: 'memorial', group: 'For an occasion', name: 'In memory: epitaphs', note: 'Gentle words for a headstone, a memorial card or a remembrance book.', items: [
    ['Forever in our hearts.', ''],
    ['Gone from our sight, but never from our hearts.', ''],
    ['Loved beyond measure, missed beyond words.', ''],
    ['Until we meet again.', ''],
    ['Rest in peace.', ''],
    ['To live in hearts we leave behind is not to die.', 'Thomas Campbell, Hallowed Ground, 1825'],
    ['Unable are the loved to die, for love is immortality.', 'Emily Dickinson'],
    ['Death is nothing at all. I have only slipped away into the next room.', 'Henry Scott Holland, 1910'],
    ['The song is ended, but the melody lingers on.', 'Irving Berlin, 1927'],
    ['Lived well, laughed often, loved much.', 'After Bessie Anderson Stanley, 1904'],
    ['Death leaves a heartache no one can heal; love leaves a memory no one can steal.', 'Irish headstone'],
    ['Blessed are they that mourn: for they shall be comforted.', 'Matthew 5:4'],
    ['Well done, thou good and faithful servant.', 'Matthew 25:21'],
    ['Those we love don\'t go away; they walk beside us every day.', 'Traditional'],
    ['That\'s all folks!', 'The headstone of Mel Blanc, the voice of Bugs Bunny'] ] },

  { id: 'declaration', group: 'For an occasion', name: 'Declarations, vows and certificates', note: 'Founding words, promises and the formal phrases that open and close a certificate.', items: [
    ['We hold these truths to be self-evident, that all men are created equal.', 'Declaration of Independence, 1776'],
    ['Life, Liberty and the pursuit of Happiness.', 'Declaration of Independence, 1776'],
    ['All human beings are born free and equal in dignity and rights.', 'Universal Declaration of Human Rights, Article 1, 1948'],
    ['Everyone has the right to education.', 'Universal Declaration of Human Rights, Article 26, 1948'],
    ['To have and to hold from this day forward, for better, for worse, for richer, for poorer, in sickness and in health, to love and to cherish.', 'Book of Common Prayer, 1662'],
    ['Whither thou goest, I will go; and where thou lodgest, I will lodge.', 'Ruth 1:16'],
    ['On my honor, I will do my best.', 'Scout Oath'],
    ['First, do no harm.', 'After the Hippocratic Oath'],
    ['Be it known to all by these presents.', 'Opening of a certificate'],
    ['This certificate is presented in recognition of outstanding achievement.', 'Certificate'],
    ['In witness whereof, I have hereunto set my hand.', 'Closing of a certificate'],
    ['I promise to practice a little every day.', 'A calligrapher\'s pledge'] ] },

  /* ---------- advice and goals ---------- */
  { id: 'presidents', group: 'Advice and goals', name: 'Presidents: words to live by', note: 'Advice from American presidents, in their own words.', items: [
    ['It is better to offer no excuse than a bad one.', 'George Washington, 1791'],
    ['Associate yourself with men of good quality if you esteem your own reputation; for \'tis better to be alone than in bad company.', 'George Washington, Rules of Civility'],
    ['Facts are stubborn things.', 'John Adams, 1770'],
    ['Honesty is the first chapter in the book of wisdom.', 'Thomas Jefferson, 1819'],
    ['With malice toward none, with charity for all.', 'Abraham Lincoln, 1865'],
    ['We are not enemies, but friends. We must not be enemies.', 'Abraham Lincoln, 1861'],
    ['Do what you can, with what you have, where you are.', 'Theodore Roosevelt, 1913'],
    ['Far and away the best prize that life offers is the chance to work hard at work worth doing.', 'Theodore Roosevelt, 1903'],
    ['The only thing we have to fear is fear itself.', 'Franklin D. Roosevelt, 1933'],
    ['The buck stops here.', 'Sign on Harry S. Truman\'s desk'],
    ['Plans are worthless, but planning is everything.', 'Dwight D. Eisenhower, 1957'],
    ['Ask not what your country can do for you; ask what you can do for your country.', 'John F. Kennedy, 1961'] ] },

  { id: 'foreign', group: 'Advice and goals', name: 'Inspiration from other languages', note: 'Sayings that carry over well, written in the original and then in English.', items: [
    ['Nulla dies sine linea: no day without a line.', 'Latin, after Pliny the Elder'],
    ['Carpe diem: seize the day.', 'Latin, Horace'],
    ['Festina lente: make haste slowly.', 'Latin, Augustus'],
    ['Per aspera ad astra: through hardships to the stars.', 'Latin'],
    ['Gnothi seauton: know thyself.', 'Greek, the temple at Delphi'],
    ['Nana korobi ya oki: fall seven times, stand up eight.', 'Japanese proverb'],
    ['Ichi-go ichi-e: one time, one meeting.', 'Japanese tea ceremony'],
    ['Saru mo ki kara ochiru: even monkeys fall from trees.', 'Japanese proverb'],
    ['Piano piano si va lontano: slowly, slowly, one goes far.', 'Italian proverb'],
    ['Poco a poco se va lejos: little by little, one goes far.', 'Spanish proverb'],
    ['Petit à petit, l\'oiseau fait son nid: little by little, the bird builds its nest.', 'French proverb'],
    ['Übung macht den Meister: practice makes the master.', 'German proverb'],
    ['Shui di shi chuan: dripping water wears through stone.', 'Chinese proverb'],
    ['Haba na haba hujaza kibaba: little by little fills the measure.', 'Swahili proverb'],
    ['Al-sabr miftah al-faraj: patience is the key to relief.', 'Arabic proverb'],
    ['Vasudhaiva kutumbakam: the world is one family.', 'Sanskrit, Maha Upanishad'],
    ['Ubuntu: I am because we are.', 'Nguni Bantu philosophy'],
    ['Det finnes ikke dårlig vær, bare dårlige klær: there is no bad weather, only bad clothes.', 'Norwegian saying'] ] },

  { id: 'watts', group: 'Advice and goals', name: 'Alan Watts', note: 'The British philosopher who brought Zen to the West Coast.', items: [
    ['The only way to make sense out of change is to plunge into it, move with it, and join the dance.', 'Alan Watts, The Wisdom of Insecurity'],
    ['No valid plans for the future can be made by those who have no capacity for living now.', 'Alan Watts, The Wisdom of Insecurity'],
    ['Trying to define yourself is like trying to bite your own teeth.', 'Alan Watts'],
    ['Muddy water is best cleared by leaving it alone.', 'Alan Watts'],
    ['This is the real secret of life: to be completely engaged with what you are doing in the here and now.', 'Alan Watts'],
    ['You are a function of what the whole universe is doing in the same way that a wave is a function of what the whole ocean is doing.', 'Alan Watts'],
    ['Man suffers only because he takes seriously what the gods made for fun.', 'Alan Watts'] ] },

  /* each line checked against his books or notebooks; many sayings credited to him are not his */
  { id: 'twain', group: 'Advice and goals', name: 'Mark Twain', note: 'Dry advice from the author of Huckleberry Finn, in his own words.', items: [
    ['Let us endeavor so to live that when we come to die even the undertaker will be sorry.', 'Mark Twain, Pudd\'nhead Wilson, 1894'],
    ['Wrinkles should merely indicate where smiles have been.', 'Mark Twain, Following the Equator, 1897'],
    ['Against the assault of laughter nothing can stand.', 'Mark Twain, The Mysterious Stranger, 1916'],
    ['To be good is noble; but to show others how to be good is nobler and no trouble.', 'Mark Twain, Following the Equator, 1897'],
    ['By trying we can easily learn to endure adversity. Another man\'s, I mean.', 'Mark Twain, Following the Equator, 1897'],
    ['Truth is stranger than fiction, but it is because Fiction is obliged to stick to possibilities; Truth isn\'t.', 'Mark Twain, Following the Equator, 1897'],
    ['Everything human is pathetic. The secret source of Humor itself is not joy but sorrow. There is no humor in heaven.', 'Mark Twain, Following the Equator, 1897'],
    ['The only way to keep your health is to eat what you don\'t want, drink what you don\'t like, and do what you\'d druther not.', 'Mark Twain, Following the Equator, 1897'],
    ['Honesty: the best of all the lost arts.', 'Mark Twain, notebook, 1902'],
    ['Get your facts first, and then you can distort them as much as you please.', 'Mark Twain, quoted by Rudyard Kipling'],
    ['Whenever you find yourself on the side of the majority, it is time to reform (or pause and reflect).', 'Mark Twain, notebook, 1904'],
    ['All you need in this life is ignorance and confidence, and then Success is sure.', 'Mark Twain, notebook, 1887'],
    ['Optimist: person who travels on nothing from nowhere to happiness.', 'Mark Twain, More Maxims of Mark, 1927'],
    ['The report of my death was an exaggeration.', 'Mark Twain, 1897'],
    ['Sanity and happiness are an impossible combination.', 'Mark Twain, The Mysterious Stranger, 1916'] ] },

  { id: 'convictions', group: 'Advice and goals', name: 'Duty, happiness and conviction', note: 'Short lines on what to do, what to choose and what to hold dear.', items: [
    ['Do your duty, do not expect reward.', 'After the Bhagavad Gita 2:47'],
    ['People tend to choose the perceived shortest path to happiness.', ''],
    ['They have uncrowned Him.', 'Archbishop Marcel Lefebvre, 1987'],
    ['Perfection is the biggest hindrance to function.', 'Physicsduck, on YouTube'],
    ['Cantor\'s diagonalization proof holds a special place in my heart.', ''] ] },
  { id: 'hippie', group: 'Advice and goals', name: 'Peace and love: sayings of the 60s and 70s', note: 'Gentle slogans and song lines from the counterculture years.', items: [
    ['All you need is love.', 'The Beatles, 1967'],
    ['Give peace a chance.', 'John Lennon, 1969'],
    ['Let it be.', 'The Beatles, 1970'],
    ['Here comes the sun.', 'George Harrison, 1969'],
    ['Be here now.', 'Ram Dass, 1971'],
    ['Go with the flow.', '1960s saying'],
    ['Today is the first day of the rest of your life.', '1960s saying'],
    ['Live simply so that others may simply live.', '1970s saying'],
    ['Small is beautiful.', 'E. F. Schumacher, 1973'],
    ['Keep on truckin\'.', 'Robert Crumb, 1968'],
    ['Flower power.', 'Allen Ginsberg, 1965'] ] },

  { id: 'bucket', group: 'Advice and goals', name: 'Bucket list goals', note: 'Write it down and it starts to happen.', items: [
    ['Fill a whole notebook in italic hand.', 'Bucket list'],
    ['See the northern lights.', 'Bucket list'],
    ['Stand under a total solar eclipse.', 'Bucket list'],
    ['Walk the Camino de Santiago.', 'Bucket list'],
    ['Ride the Trans-Siberian Railway.', 'Bucket list'],
    ['Sail through the Panama Canal.', 'Bucket list'],
    ['See the cherry blossoms in Kyoto.', 'Bucket list'],
    ['Hike the Grand Canyon rim to rim.', 'Bucket list'],
    ['Watch the sunrise at Machu Picchu.', 'Bucket list'],
    ['Float in the Dead Sea.', 'Bucket list'],
    ['Drive Route 66 end to end.', 'Bucket list'],
    ['Sleep under the stars in the desert.', 'Bucket list'],
    ['Learn a new language.', 'Bucket list'],
    ['Learn to play an instrument.', 'Bucket list'],
    ['Visit all seven continents.', 'Bucket list'],
    ['Plant a tree and watch it grow.', 'Bucket list'],
    ['Write a letter by hand to every friend.', 'Bucket list'],
    ['Run a marathon, or at least a 10K.', 'Bucket list'] ] },

  /* ---------- faith and philosophy ---------- */
  { id: 'commandments', group: 'Faith and philosophy', name: 'The Ten Commandments', note: 'Exodus 20, King James Version.', items: [
    ['Thou shalt have no other gods before me.', 'First commandment, Exodus 20:3'],
    ['Thou shalt not make unto thee any graven image.', 'Second commandment, Exodus 20:4'],
    ['Thou shalt not take the name of the Lord thy God in vain.', 'Third commandment, Exodus 20:7'],
    ['Remember the sabbath day, to keep it holy.', 'Fourth commandment, Exodus 20:8'],
    ['Honour thy father and thy mother.', 'Fifth commandment, Exodus 20:12'],
    ['Thou shalt not kill.', 'Sixth commandment, Exodus 20:13'],
    ['Thou shalt not commit adultery.', 'Seventh commandment, Exodus 20:14'],
    ['Thou shalt not steal.', 'Eighth commandment, Exodus 20:15'],
    ['Thou shalt not bear false witness against thy neighbour.', 'Ninth commandment, Exodus 20:16'],
    ['Thou shalt not covet thy neighbour\'s house.', 'Tenth commandment, Exodus 20:17'] ] },

  { id: 'quran', group: 'Faith and philosophy', name: 'The Qur\'an: guidance', note: 'Verses on conduct, in Marmaduke Pickthall\'s 1930 translation.', items: [
    ['There is no compulsion in religion.', 'Qur\'an 2:256'],
    ['Allah tasketh not a soul beyond its scope.', 'Qur\'an 2:286'],
    ['Lo! Allah is with the steadfast.', 'Qur\'an 2:153'],
    ['But lo! with hardship goeth ease.', 'Qur\'an 94:5'],
    ['Whoso saveth the life of one, it shall be as if he had saved the life of all mankind.', 'Qur\'an 5:32 (abridged)'],
    ['We have made you nations and tribes that ye may know one another.', 'Qur\'an 49:13 (abridged)'],
    ['Be ye staunch in justice, even though it be against yourselves.', 'Qur\'an 4:135 (abridged)'],
    ['Shun much suspicion. And spy not, neither backbite one another.', 'Qur\'an 49:12 (abridged)'],
    ['Fill the measure when ye measure, and weigh with a right balance.', 'Qur\'an 17:35'],
    ['Repel evil with that which is better.', 'Qur\'an 23:96'],
    ['Eat and drink, but be not prodigal.', 'Qur\'an 7:31 (abridged)'],
    ['And walk not in the earth exultant.', 'Qur\'an 17:37'] ] },

  { id: 'tao', group: 'Faith and philosophy', name: 'Tao Te Ching', note: 'Laozi, in James Legge\'s 1891 translation.', items: [
    ['The journey of a thousand li commenced with a single step.', 'Tao Te Ching, ch. 64'],
    ['He who knows other men is discerning; he who knows himself is intelligent.', 'Tao Te Ching, ch. 33'],
    ['He who overcomes others is strong; he who overcomes himself is mighty.', 'Tao Te Ching, ch. 33'],
    ['He who is satisfied with his lot is rich.', 'Tao Te Ching, ch. 33'],
    ['The highest excellence is like that of water.', 'Tao Te Ching, ch. 8'],
    ['When the work is done, and one\'s name is becoming distinguished, to withdraw into obscurity is the way of Heaven.', 'Tao Te Ching, ch. 9'],
    ['There is no calamity greater than to be discontented with one\'s lot.', 'Tao Te Ching, ch. 46 (abridged)'] ] },

  { id: 'buddhist', group: 'Faith and philosophy', name: 'Buddhist teachings', note: 'The Dhammapada in Max Muller\'s 1881 translation, and the Eightfold Path.', items: [
    ['All that we are is the result of what we have thought.', 'Dhammapada 1'],
    ['Hatred does not cease by hatred at any time: hatred ceases by love, this is an old rule.', 'Dhammapada 5'],
    ['As rain breaks through an ill-thatched house, passion will break through an unreflecting mind.', 'Dhammapada 13'],
    ['If one man conquer in battle a thousand times thousand men, and if another conquer himself, he is the greatest of conquerors.', 'Dhammapada 103'],
    ['Health is the greatest of gifts, contentedness the best riches.', 'Dhammapada 204 (abridged)'],
    ['Let a man overcome anger by love, let him overcome evil by good.', 'Dhammapada 223 (abridged)'],
    ['You yourself must make an effort. The Tathagatas are only preachers.', 'Dhammapada 276'],
    ['Right view, right intention, right speech, right action, right livelihood, right effort, right mindfulness, right concentration.', 'The Noble Eightfold Path'] ] },

  /* ---------- movies, TV and games ---------- */
  { id: 'trek', group: 'Movies, TV and games', name: 'Star Trek', note: 'Words to live by from the original series, The Next Generation, Deep Space Nine, Voyager and the films.', items: [
    ['Space: the final frontier.', 'Opening narration, the original series'],
    ['Live long and prosper.', 'Spock'],
    ['Infinite diversity in infinite combinations.', 'Vulcan philosophy, "Is There in Truth No Beauty?"'],
    ['Things are only impossible until they\'re not.', 'Picard, TNG "When the Bough Breaks"'],
    ['It is possible to commit no mistakes and still lose. That is not a weakness; that is life.', 'Picard, TNG "Peak Performance"'],
    ['The first duty of every Starfleet officer is to the truth.', 'Picard, TNG "The First Duty"'],
    ['Seize the time. Live now. Make now always the most precious time. Now will never come again.', 'Picard, TNG "The Inner Light"'],
    ['Time is a companion who goes with us on the journey and reminds us to cherish every moment, because they\'ll never come again.', 'Picard, Star Trek Generations'],
    ['What we leave behind is not as important as how we\'ve lived.', 'Picard, Star Trek Generations'],
    ['The needs of the many outweigh the needs of the few.', 'Spock, The Wrath of Khan'],
    ['I have been, and always shall be, your friend.', 'Spock, The Wrath of Khan'],
    ['There are always possibilities.', 'Spock, The Wrath of Khan'],
    ['Logic is the beginning of wisdom, not the end.', 'Spock, The Undiscovered Country'],
    ['Change is the essential process of all existence.', 'Spock, "Let That Be Your Last Battlefield"'],
    ['Insufficient facts always invite danger.', 'Spock, "Space Seed"'],
    ['Without freedom of choice, there is no creativity.', 'Kirk, "The Return of the Archons"'],
    ['Risk is our business. That\'s what this starship is all about.', 'Kirk, "Return to Tomorrow"'],
    ['I don\'t believe in the no-win scenario.', 'Kirk, The Wrath of Khan'],
    ['The prejudices people feel about each other disappear when they get to know each other.', 'Kirk, "Elaan of Troyius"'],
    ['Compassion: that\'s the one thing no machine ever had. Maybe it\'s the one thing that keeps men ahead of them.', 'McCoy, "The Ultimate Computer"'],
    ['You can use logic to justify almost anything. That\'s its power, and its flaw.', 'Janeway, Voyager "Prime Factors"'],
    ['It\'s easy to be a saint in paradise.', 'Sisko, DS9 "The Maquis"'],
    ['Darmok and Jalad at Tanagra.', 'TNG "Darmok": two strangers become allies by facing danger together'] ] },

  { id: 'ferengi', group: 'Movies, TV and games', name: 'Ferengi Rules of Acquisition', note: 'From Star Trek: Deep Space Nine. Profit is its own reward.', items: [
    ['Once you have their money, you never give it back.', 'Rule of Acquisition 1'],
    ['Never spend more for an acquisition than you have to.', 'Rule of Acquisition 3'],
    ['Never allow family to stand in the way of opportunity.', 'Rule of Acquisition 6'],
    ['Keep your ears open.', 'Rule of Acquisition 7'],
    ['Opportunity plus instinct equals profit.', 'Rule of Acquisition 9'],
    ['Greed is eternal.', 'Rule of Acquisition 10'],
    ['A deal is a deal.', 'Rule of Acquisition 16'],
    ['Never place friendship above profit.', 'Rule of Acquisition 21'],
    ['A wise man can hear profit in the wind.', 'Rule of Acquisition 22'],
    ['Never make fun of a Ferengi\'s mother.', 'Rule of Acquisition 31'],
    ['Peace is good for business.', 'Rule of Acquisition 35'],
    ['Expand or die.', 'Rule of Acquisition 45'],
    ['The bigger the smile, the sharper the knife.', 'Rule of Acquisition 48'],
    ['Good customers are as rare as latinum. Treasure them.', 'Rule of Acquisition 57'],
    ['Free advice is seldom cheap.', 'Rule of Acquisition 59'],
    ['The riskier the road, the greater the profit.', 'Rule of Acquisition 62'],
    ['Knowledge equals profit.', 'Rule of Acquisition 74'],
    ['Nature decays, but latinum lasts forever.', 'Rule of Acquisition 102'],
    ['Dignity and an empty sack is worth the sack.', 'Rule of Acquisition 109'],
    ['Hear all, trust nothing.', 'Rule of Acquisition 190'],
    ['Sometimes the only thing more dangerous than a question is an answer.', 'Rule of Acquisition 208'],
    ['No good deed ever goes unpunished.', 'Rule of Acquisition 285'] ] },

  { id: 'godfather', group: 'Movies, TV and games', name: 'The Godfather', note: 'Francis Ford Coppola\'s trilogy, 1972 to 1990.', items: [
    ['I\'m gonna make him an offer he can\'t refuse.', 'Vito Corleone, The Godfather'],
    ['It\'s not personal, Sonny. It\'s strictly business.', 'Michael Corleone, The Godfather'],
    ['A man who doesn\'t spend time with his family can never be a real man.', 'Vito Corleone, The Godfather'],
    ['Never tell anybody outside the family what you\'re thinking again.', 'Vito Corleone, The Godfather'],
    ['Keep your friends close, but your enemies closer.', 'Michael Corleone, The Godfather Part II'],
    ['Never hate your enemies. It affects your judgment.', 'Michael Corleone, The Godfather Part III'] ] },

  { id: 'dogma', group: 'Movies, TV and games', name: 'Dogma', note: 'Kevin Smith, 1999.', items: [
    ['I think it\'s better to have ideas. You can change an idea. Changing a belief is trickier.', 'Rufus, Dogma'] ] },

  { id: 'swordfish', group: 'Movies, TV and games', name: 'Swordfish', note: '2001.', items: [
    ['What the eye sees and the ear hears, the mind believes.', 'Gabriel Shear, Swordfish'] ] },

  { id: 'matrix', group: 'Movies, TV and games', name: 'The Matrix', note: 'The Wachowskis, 1999.', items: [
    ['There is no spoon.', 'Spoon Boy, The Matrix'],
    ['Free your mind.', 'Morpheus, The Matrix'],
    ['I can only show you the door. You\'re the one that has to walk through it.', 'Morpheus, The Matrix'],
    ['There\'s a difference between knowing the path and walking the path.', 'Morpheus, The Matrix'],
    ['Welcome to the real world.', 'Morpheus, The Matrix'],
    ['Ignorance is bliss.', 'Cypher, The Matrix'],
    ['I know kung fu.', 'Neo, The Matrix'] ] },

  { id: 'idiocracy', group: 'Movies, TV and games', name: 'Idiocracy', note: 'Mike Judge, 2006.', items: [
    ['Brawndo\'s got what plants crave. It\'s got electrolytes.', 'Idiocracy'],
    ['Welcome to Costco. I love you.', 'Idiocracy'],
    ['Why come you don\'t have a tattoo?', 'Frito, Idiocracy'] ] },

  { id: 'anime', group: 'Movies, TV and games', name: 'Anime and gaming', note: 'Catchphrases, dub lines and the internet\'s favorite mistranslation.', items: [
    ['All your base are belong to us.', 'Zero Wing, 1991'],
    ['For great justice.', 'Zero Wing, 1991'],
    ['It\'s over nine thousand!', 'Vegeta, Dragon Ball Z'],
    ['Believe it!', 'Naruto'],
    ['I\'m gonna be King of the Pirates!', 'Luffy, One Piece'],
    ['Go beyond! Plus Ultra!', 'My Hero Academia'],
    ['A lesson without pain is meaningless.', 'Fullmetal Alchemist: Brotherhood'],
    ['To obtain, something of equal value must be lost.', 'Fullmetal Alchemist'],
    ['Whatever happens, happens.', 'Spike Spiegel, Cowboy Bebop'],
    ['See you, space cowboy.', 'Cowboy Bebop'],
    ['Gotta catch \'em all!', 'Pokémon'],
    ['I\'ll take a potato chip... and eat it!', 'Light Yagami, Death Note'],
    ['It\'s dangerous to go alone! Take this.', 'The Legend of Zelda, 1986'],
    ['Thank you Mario! But our princess is in another castle!', 'Super Mario Bros., 1985'],
    ['The cake is a lie.', 'Portal, 2007'],
    ['Do a barrel roll!', 'Star Fox 64, 1997'] ] },

  /* ---------- just for fun ---------- */
  { id: 'satire', group: 'Just for fun', name: 'Satirical advice', note: 'Life advice, ironically.', items: [
    ['If at first you don\'t succeed, redefine success.', 'Satirical advice'],
    ['Always give one hundred and ten percent, and keep the extra ten for yourself.', 'Satirical advice'],
    ['Measure twice, cut once, then blame the ruler.', 'Satirical advice'],
    ['The early bird gets the worm, but the second mouse gets the cheese.', 'Folk saying'],
    ['Hard work never hurt anybody, but why take the chance?', 'Folk saying'],
    ['Never put off until tomorrow what you can avoid altogether.', 'Satirical advice'],
    ['Live every day as if it were your last, and you will soon run out of sick days.', 'Satirical advice'],
    ['Dance like nobody is watching. Email like it will be read aloud in court.', 'Office wisdom'],
    ['Practice makes permanent, so practice the right stroke.', 'Calligraphy advice'],
    ['Your nib does not care about your feelings. Hold it at forty-five degrees.', 'Calligraphy advice'] ] },

  { id: 'despair', group: 'Just for fun', name: 'Despair, Inc. Demotivators', note: 'Motivational posters, inverted.', items: [
    ['Mediocrity: it takes a lot less time, and most people won\'t notice the difference until it\'s too late.', 'Despair, Inc.'],
    ['Procrastination: hard work often pays off after time, but laziness always pays off now.', 'Despair, Inc.'],
    ['Teamwork: a few harmless flakes working together can unleash an avalanche of destruction.', 'Despair, Inc.'],
    ['Ambition: the journey of a thousand miles sometimes ends very, very badly.', 'Despair, Inc.'],
    ['Consulting: if you\'re not a part of the solution, there\'s good money to be made in prolonging the problem.', 'Despair, Inc.'],
    ['Potential: not everyone gets to be an astronaut when they grow up.', 'Despair, Inc.'] ] },

  { id: 'linkedin', group: 'Just for fun', name: 'Inspirational LinkedIn wisdom', note: 'Thought leadership, lovingly parodied.', items: [
    ['My toddler spilled juice this morning. Five lessons on leadership.', 'LinkedIn post'],
    ['Humbled and honored to announce that I have been humbled and honored.', 'LinkedIn post'],
    ['Failure is just success that has not been reframed yet.', 'LinkedIn post'],
    ['Hustle is a mindset. So is a nap.', 'LinkedIn post'],
    ['Woke up at four. Journaled. Cold plunge. Still no reply to my email.', 'LinkedIn post'],
    ['Leaders eat last. Managers eat the leftovers in the break room.', 'LinkedIn post'],
    ['Unpopular opinion: water is wet. Agree?', 'LinkedIn post'],
    ['I don\'t hire for skills. I hire for vibes. Thoughts?', 'LinkedIn post'] ] },

  /* ---------- word lists ---------- */
  { id: 'cities', group: 'Word lists', name: 'Major cities', flow: true, note: 'World cities to letter, with their countries.', items: [
    ['Tokyo', 'Japan'], ['Delhi', 'India'], ['Shanghai', 'China'], ['Sao Paulo', 'Brazil'], ['Mexico City', 'Mexico'],
    ['Cairo', 'Egypt'], ['Mumbai', 'India'], ['Beijing', 'China'], ['Dhaka', 'Bangladesh'], ['Osaka', 'Japan'],
    ['New York', 'United States'], ['Karachi', 'Pakistan'], ['Buenos Aires', 'Argentina'], ['Istanbul', 'Turkey'], ['Kolkata', 'India'],
    ['Lagos', 'Nigeria'], ['Manila', 'Philippines'], ['Rio de Janeiro', 'Brazil'], ['Los Angeles', 'United States'], ['Moscow', 'Russia'],
    ['Paris', 'France'], ['London', 'United Kingdom'], ['Bangkok', 'Thailand'], ['Jakarta', 'Indonesia'], ['Seoul', 'South Korea'],
    ['Lima', 'Peru'], ['Tehran', 'Iran'], ['Bogota', 'Colombia'], ['Chicago', 'United States'], ['Toronto', 'Canada'],
    ['Sydney', 'Australia'], ['Madrid', 'Spain'], ['Rome', 'Italy'], ['Berlin', 'Germany'], ['Nairobi', 'Kenya'],
    ['Singapore', 'Singapore'], ['Dubai', 'United Arab Emirates'], ['Hong Kong', 'China'], ['Johannesburg', 'South Africa'], ['Vienna', 'Austria'],
    ['Prague', 'Czech Republic'], ['Amsterdam', 'Netherlands'], ['Athens', 'Greece'], ['Lisbon', 'Portugal'], ['Havana', 'Cuba'],
    ['Kyoto', 'Japan'], ['Venice', 'Italy'], ['Marrakesh', 'Morocco'], ['Reykjavik', 'Iceland'], ['Florence', 'Italy'] ] },

  { id: 'rivers', group: 'Word lists', name: 'Major rivers', flow: true, note: 'The great rivers of the world.', items: [
    ['Nile', 'Africa'], ['Amazon', 'South America'], ['Yangtze', 'China'], ['Mississippi', 'United States'], ['Yenisei', 'Russia'],
    ['Yellow River', 'China'], ['Ob', 'Russia'], ['Parana', 'South America'], ['Congo', 'Africa'], ['Amur', 'Russia and China'],
    ['Lena', 'Russia'], ['Mekong', 'Southeast Asia'], ['Mackenzie', 'Canada'], ['Niger', 'Africa'], ['Murray', 'Australia'],
    ['Volga', 'Russia'], ['Danube', 'Europe'], ['Ganges', 'India and Bangladesh'], ['Indus', 'Pakistan'], ['Euphrates', 'Middle East'],
    ['Tigris', 'Middle East'], ['Rhine', 'Europe'], ['Zambezi', 'Africa'], ['Orinoco', 'South America'], ['Missouri', 'United States'],
    ['Yukon', 'Canada and Alaska'], ['Colorado', 'United States and Mexico'], ['Columbia', 'United States and Canada'], ['Rio Grande', 'United States and Mexico'], ['Saint Lawrence', 'Canada'],
    ['Thames', 'England'], ['Seine', 'France'], ['Tiber', 'Italy'], ['Jordan', 'Middle East'], ['Hudson', 'United States'] ] },

  { id: 'waterways', group: 'Word lists', name: 'Navigation passages and waterways', flow: true, note: 'Canals, straits and passages that shipping depends on.', items: [
    ['Panama Canal', 'Atlantic to Pacific'], ['Suez Canal', 'Mediterranean to Red Sea'], ['Strait of Gibraltar', 'Atlantic to Mediterranean'],
    ['Strait of Hormuz', 'Persian Gulf to Gulf of Oman'], ['Strait of Malacca', 'Indian Ocean to South China Sea'], ['Bosphorus', 'Black Sea to Sea of Marmara'],
    ['Dardanelles', 'Sea of Marmara to Aegean'], ['English Channel', 'Atlantic to North Sea'], ['Strait of Dover', 'English Channel to North Sea'],
    ['Bab-el-Mandeb', 'Red Sea to Gulf of Aden'], ['Strait of Magellan', 'Atlantic to Pacific'], ['Drake Passage', 'South of Cape Horn'],
    ['Northwest Passage', 'Through the Canadian Arctic'], ['Northern Sea Route', 'Along the Arctic coast of Russia'], ['Kiel Canal', 'North Sea to Baltic'],
    ['Corinth Canal', 'Gulf of Corinth to Saronic Gulf'], ['Bering Strait', 'Pacific to Arctic'], ['Taiwan Strait', 'East China Sea to South China Sea'],
    ['Strait of Messina', 'Tyrrhenian to Ionian Sea'], ['Torres Strait', 'Coral Sea to Arafura Sea'], ['Sunda Strait', 'Java Sea to Indian Ocean'],
    ['Lombok Strait', 'Bali Sea to Indian Ocean'], ['Saint Lawrence Seaway', 'Great Lakes to Atlantic'], ['Erie Canal', 'Hudson River to Lake Erie'],
    ['Intracoastal Waterway', 'US Atlantic and Gulf coasts'], ['Skagerrak', 'North Sea to Kattegat'], ['Oresund', 'Kattegat to Baltic'],
    ['Windward Passage', 'Between Cuba and Haiti'], ['Mona Passage', 'Between Hispaniola and Puerto Rico'], ['Cape of Good Hope', 'The long way round Africa'],
    ['Cape Horn', 'The long way round South America'] ] }
];
