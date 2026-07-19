import type { Verse } from '@/lib/types'

export const VERSES: Verse[] = [
  // ---- BLESSED ----
  {
    ref: '1 Timothy 5:23',
    text: 'Drink no longer water, but use a little wine for thy stomach’s sake and thine often infirmities.',
    tiers: ['blessed'], sins: [],
    application: 'A little {drink} for thy stomach’s sake is the very prescription of the Apostle Paul. The operative word, as ever, is “little.”',
  },
  {
    ref: 'Psalm 104:14-15',
    text: 'He causeth the grass to grow for the cattle, and herb for the service of man… and wine that maketh glad the heart of man.',
    tiers: ['blessed'], sins: [],
    application: 'Scripture counts wine among the gifts that gladden the heart of man. Thy {qty} {unit} of {drink}, taken gratefully, may gladden and not destroy.',
  },
  {
    ref: 'Ecclesiastes 9:7',
    text: 'Go thy way, eat thy bread with joy, and drink thy wine with a merry heart; for God now accepteth thy works.',
    tiers: ['blessed'], sins: [],
    application: 'The Preacher himself bids thee drink with a merry heart. Merriment, note well, is not measured in volume.',
  },
  {
    ref: 'John 2:10',
    text: 'Every man at the beginning doth set forth good wine… but thou hast kept the good wine until now.',
    tiers: ['blessed', 'caution'], sins: ['pride'],
    application: 'The Lord’s first miracle was excellent wine at a wedding feast. He made it good; He did not make it endless.',
  },
  {
    ref: '1 Corinthians 10:31',
    text: 'Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.',
    tiers: ['blessed', 'caution'], sins: ['vanity'],
    application: 'Whether ye eat or drink, do all to the glory of God. Ask honestly whom {qty} {unit} of {drink} glorifieth.',
  },
  // ---- CAUTION ----
  {
    ref: 'Proverbs 25:16',
    text: 'Hast thou found honey? eat so much as is sufficient for thee, lest thou be filled therewith, and vomit it.',
    tiers: ['caution', 'flirting'], sins: ['gluttony'],
    application: 'What is said of honey holdeth for {drink}: enough is a feast, and more is a purge.',
  },
  {
    ref: '1 Corinthians 6:12',
    text: 'All things are lawful unto me, but all things are not expedient: all things are lawful for me, but I will not be brought under the power of any.',
    tiers: ['caution'], sins: ['sloth', 'vanity'],
    application: 'Lawful, perhaps. Expedient? Consider whether {qty} {unit} of {drink} serveth thee, or thou it.',
  },
  {
    ref: 'Ephesians 5:15-16',
    text: 'See then that ye walk circumspectly, not as fools, but as wise, redeeming the time, because the days are evil.',
    tiers: ['caution'], sins: ['pride', 'vanity'],
    application: 'Walk circumspectly, as the wise. After {qty} {unit} of {drink}, walking of any kind becometh negotiable.',
  },
  {
    ref: '1 Peter 5:8',
    text: 'Be sober, be vigilant; because your adversary the devil, as a roaring lion, walketh about, seeking whom he may devour.',
    tiers: ['caution', 'flirting'], sins: ['revelry'],
    application: 'Be sober and vigilant, for the adversary prowleth — and he loveth an open tab.',
  },
  {
    ref: 'Proverbs 23:20-21',
    text: 'Be not among winebibbers; among riotous eaters of flesh: for the drunkard and the glutton shall come to poverty.',
    tiers: ['caution', 'flirting'], sins: ['gluttony', 'revelry'],
    application: 'Be not among winebibbers. At {qty} {unit} of {drink}, thou art not merely among them; thou art their captain.',
  },
  {
    ref: 'Romans 14:21',
    text: 'It is good neither to eat flesh, nor to drink wine, nor any thing whereby thy brother stumbleth, or is offended, or is made weak.',
    tiers: ['caution'], sins: ['pride'],
    application: 'Consider thy brother who stumbleth — likely because he matched thee cup for cup.',
  },
  // ---- FLIRTING WITH SIN ----
  {
    ref: 'Proverbs 20:1',
    text: 'Wine is a mocker, strong drink is raging: and whosoever is deceived thereby is not wise.',
    tiers: ['flirting', 'repent'], sins: ['deception', 'revelry'],
    application: 'Wine is a mocker and strong drink is raging. {drink} in this quantity intendeth to deceive thee, and thou art volunteering.',
  },
  {
    ref: 'Ephesians 5:18',
    text: 'And be not drunk with wine, wherein is excess; but be filled with the Spirit.',
    tiers: ['flirting', 'repent'], sins: ['revelry'],
    application: 'Be not drunk, wherein is excess. {qty} {unit} of {drink} is not a gray area; it is the illustration.',
  },
  {
    ref: 'Proverbs 23:29-30',
    text: 'Who hath woe? who hath sorrow? who hath contentions? who hath babbling? who hath wounds without cause? who hath redness of eyes? They that tarry long at the wine.',
    tiers: ['flirting', 'repent'], sins: ['sloth', 'gluttony'],
    application: 'Who hath woe? Who hath sorrow? Who hath redness of eyes? Thou shalt, before the last of thy {qty} {unit} of {drink} is drained.',
  },
  {
    ref: 'Proverbs 23:31-32',
    text: 'Look not thou upon the wine when it is red, when it giveth his colour in the cup… At the last it biteth like a serpent, and stingeth like an adder.',
    tiers: ['flirting', 'repent'], sins: ['vanity', 'deception'],
    application: 'It sparkleth in the cup now; at the last it biteth like a serpent. The serpent is scheduled for tomorrow morning.',
  },
  {
    ref: 'Hosea 4:11',
    text: 'Whoredom and wine and new wine take away the heart.',
    tiers: ['flirting', 'repent'], sins: ['lewdness'],
    application: 'Wine taketh away the heart — and {qty} {unit} of {drink} cometh also for thy judgment, thy standards, and thy phone.',
  },
  {
    ref: 'Luke 21:34',
    text: 'And take heed to yourselves, lest at any time your hearts be overcharged with surfeiting, and drunkenness, and cares of this life.',
    tiers: ['flirting'], sins: ['gluttony', 'sloth'],
    application: 'Take heed lest thy heart be overcharged with surfeiting and drunkenness. Thy heart — and thy card left behind the bar.',
  },
  {
    ref: 'Proverbs 31:4-5',
    text: 'It is not for kings, O Lemuel, it is not for kings to drink wine; nor for princes strong drink: lest they drink, and forget the law.',
    tiers: ['flirting'], sins: ['pride', 'sloth'],
    application: 'It is not for kings to drink, lest they forget the law. Thou art not a king, yet thou hast laws to forget.',
  },
  {
    ref: 'Isaiah 28:7',
    text: 'But they also have erred through wine, and through strong drink are out of the way… they err in vision, they stumble in judgment.',
    tiers: ['flirting', 'repent'], sins: ['pride', 'deception'],
    application: 'Even priests and prophets erred through strong drink and stumbled in judgment. Thy odds with {qty} {unit} of {drink} are not better than a prophet’s.',
  },
  {
    ref: 'Proverbs 31:6-7',
    text: 'Give strong drink unto him that is ready to perish, and wine unto those that be of heavy hearts.',
    tiers: ['flirting'], sins: ['sloth'],
    application: 'Strong drink is scripture’s mercy for him that is ready to perish. Art thou perishing, or art thou merely at a party?',
  },
  {
    ref: 'Genesis 9:21',
    text: 'And he drank of the wine, and was drunken; and he was uncovered within his tent.',
    tiers: ['flirting', 'repent'], sins: ['lewdness', 'vanity'],
    application: 'Noah — righteous enough to be spared the flood — was one binge from a family scandal in a tent. Thou art not more righteous than Noah.',
  },
  // ---- REPENT ----
  {
    ref: 'Galatians 5:19-21',
    text: 'Now the works of the flesh are manifest, which are these; Adultery, fornication, uncleanness, lasciviousness… drunkenness, revellings, and such like.',
    tiers: ['repent'], sins: ['revelry', 'lewdness'],
    application: 'Drunkenness and revellings are named works of the flesh in the same breath as lasciviousness. {qty} {unit} of {drink} is how one list becometh an itinerary.',
  },
  {
    ref: '1 Peter 4:3',
    text: 'For the time past of our life may suffice us… when we walked in lasciviousness, lusts, excess of wine, revellings, banquetings.',
    tiers: ['repent'], sins: ['lewdness', 'revelry'],
    application: 'Lasciviousness, excess of wine, revellings, banquetings — Peter wrote it as a warning, not as thy plan for the evening.',
  },
  {
    ref: 'Isaiah 5:11',
    text: 'Woe unto them that rise up early in the morning, that they may follow strong drink; that continue until night, till wine inflame them!',
    tiers: ['repent'], sins: ['sloth', 'revelry'],
    application: '{drink} at this measure is not a beverage; it is a schedule. Woe unto them that keep it.',
  },
  {
    ref: 'Romans 13:13',
    text: 'Let us walk honestly, as in the day; not in rioting and drunkenness, not in chambering and wantonness, not in strife and envying.',
    tiers: ['repent'], sins: ['lewdness', 'revelry'],
    application: 'Not in rioting and drunkenness, not in chambering and wantonness — four words that describe precisely where {qty} {unit} of {drink} leadeth.',
  },
  {
    ref: '1 Corinthians 6:10',
    text: 'Nor thieves, nor covetous, nor drunkards, nor revilers, nor extortioners, shall inherit the kingdom of God.',
    tiers: ['repent'], sins: ['revelry'],
    application: 'Paul’s list of who inheriteth not the kingdom includeth drunkards by name. This is not a technicality to test with {qty} {unit} of {drink}.',
  },
  {
    ref: 'Habakkuk 2:15',
    text: 'Woe unto him that giveth his neighbour drink, that puttest thy bottle to him, and makest him drunken also!',
    tiers: ['repent'], sins: ['deception', 'revelry'],
    application: 'Woe unto him that giveth his neighbour drink. Yes, buying the round counteth.',
  },
  {
    ref: 'Joel 1:5',
    text: 'Awake, ye drunkards, and weep; and howl, all ye drinkers of wine.',
    tiers: ['repent'], sins: ['sloth', 'gluttony'],
    application: 'Awake, ye drunkards, and weep. The prophet Joel hath seen thy morning after {qty} {unit} of {drink}, and it involveth howling.',
  },
]
