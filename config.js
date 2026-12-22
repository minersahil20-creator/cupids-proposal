/**
 * ============================================================
 *  VALENTINE / PROPOSAL GIFT — EASY PERSONALIZATION CONFIG
 * ============================================================
 *  Edit anything below to make this experience uniquely yours!
 */

window.PROPOSAL_CONFIG = {
  // Recipient & sender details
  partnerName: "Snehuu",
  partnerDisplayName: "Snehuu baby",
  yourName: "Someone who adores you",

  // Step 1: Personalized Welcome Screen
  nameEyebrow: "A little surprise awaits",
  nameHeading: "For my cutie",
  nameHeadingItalic: "Snehuu baby",
  nameSub: "I made something small and special just for you.",
  nameButton: "Start the surprise ♥",

  // Step 2: Bow & Arrow Stage
  bowEyebrow: "Step 02 · Cupid’s Aim",
  bowHeading: "Pull the bowstring, {name}",
  bowSub: "Drag the string back and let go to shoot the heart.",

  // Step 3: Proposal Letter + Unwrap-able Gifts
  letterEyebrow: "You hit my heart",
  letterHeading: "A proposal for",
  letterParagraphs: [
    "From the moment you walked into my days, everything started feeling a little warmer, softer, and brighter. Somehow even the quietest moments became the ones I never want to forget.",
    "You have a way of making ordinary days feel like my favorite memories. Your laugh, your kindness, and simply being you mean more to me than a single card could ever say.",
    "So I made this tiny corner of the internet to bring you a few little gifts—and to ask you one very important question from the bottom of my heart.",
  ],

  gifts: [
    {
      id: "rose",
      emoji: "🌹",
      label: "A Forever Rose",
      title: "A rose that never fades",
      message:
        "Real flowers wilt after a week, so here’s one kept just for you—along with a promise to always notice the little things that make you smile.",
    },
    {
      id: "promise",
      emoji: "💌",
      label: "A Promise Note",
      title: "My quiet promise to you",
      message:
        "I promise to listen closely, cheer the loudest for your dreams, bring you comfort on heavy days, and keep choosing kindness with you.",
    },
    {
      id: "hug",
      emoji: "🧸",
      label: "Unlimited Hugs",
      title: "Redeemable anytime pass",
      message:
        "No expiration date, no limits. Whenever you miss me, feel tired, or just want to laugh—this pass guarantees the warmest hug immediately.",
    },
  ],

  // Step 4: The Proposal Question (Exact 5-press disappearing "No"!)
  proposalQuestion: "Will you be mine,",
  proposalSub: "Take your time… though my heart already knows the answer.",
  yesLabel: "Yes, I will ♥",
  noLabel: "No",
  noMaxAttempts: 5,
  noMessages: [
    "Wait… you missed the Yes button! (1/5)",
    "Nope, my heart’s not letting you press that! (2/5)",
    "Nice try! Think about the gifts again 🥺 (3/5)",
    "Okay, now you’re just teasing me! (4/5)",
    "Fine… no more No’s allowed! Only Yes left ♥",
  ],
  noGoneMessage: "Looks like fate only left you one choice, {name} ♥",

  // Step 5: Celebration Finale Page
  finaleEyebrow: "She / He said Yes · Forever keepsake",
  finaleTitle: "You are the best memory of this year",
  finaleSubtitle: "Thanks for being a part of my life.",
  finaleParagraph:
    "Every laugh we shared, every late-night conversation, and every little moment together turned this year into something truly unforgettable. I’m so grateful our paths crossed—here’s to making even more memories together, {name}.",
  finaleSignoff: "Always grateful for you,",

  // Keepsake Polaroid strip shown on the finale page
  memories: [
    { image: "assets/memory-coffee.jpg", caption: "morning coffees & easy talks" },
    { image: "assets/memory-sunset.jpg", caption: "golden hours together" },
    { image: "assets/memory-picnic.jpg", caption: "fairy lights & quiet laughs" },
    { image: "assets/memory-rainy.jpg", caption: "warm nights & soft playlists" },
  ],
};
