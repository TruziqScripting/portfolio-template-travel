// ─────────────────────────────────────────────────────────────────────────────
//  config.js — the words, photos and links of Beyond The Wild.
//  The page is rebuilt from this file (node build.js, or the Build site action).
//
//  • Plain text only (no HTML). "&" and quotes are escaped for you.
//  • Leave a section out (delete it, or set it to null) and it disappears from the page.
//  • Search this file for PLACEHOLDER before launch:
//      creatorName (unconfirmed, leave it empty) and every image under assets/placeholders/.
//  • The only social link is Instagram. Collaborations are a DM to that account.
// ─────────────────────────────────────────────────────────────────────────────
module.exports = {
  lang: "en",

  // Brand. This is what the site shows until a personal name is confirmed.
  name: "Beyond The Wild",

  // PLACEHOLDER — creator name is not confirmed.
  // Leave this as an empty string. Do not put a name here until it is confirmed.
  // When it is set, the build uses it in the page title, the footer and the structured data.
  creatorName: "",

  // Highlight colour for buttons, labels and links (terracotta).
  accent: "#C56B4A",

  // Square logo emblem (the circle from assets/logo/beyond-the-wild-logo.jpg, without the wordmark):
  // the polaroid in the hero, the top bar, the footer, the favicon and the app icons.
  photo: "assets/logo/emblem.png",
  photoAlt: "Beyond The Wild",

  seo: {
    title: "Beyond The Wild — Travel, animals & life abroad",
    description: "The person behind Beyond the Wild. Travel, animals, growth and a new chapter in Portugal — stories, lessons and moments from the journey.",
    // Leave empty on GitHub Pages: the address is detected from the repository.
    url: "",
    imageAlt: "Snow-covered peaks and a dark forest under the Milky Way, with a meteor in the sky",
  },

  // The closing line. Shown as the big statement above the footer.
  closing: "Beyond the Wild — Discover more. Experience more. Live beyond the familiar.",
  closingLines: ["Beyond the Wild —", "Discover more.", "Experience more.", "Live beyond the familiar."],

  // Site-wide pillars. About shows them as cards, the journal filters use the same four, in this order.
  pillars: [
      {
          "id": "travel",
          "emoji": "🌍",
          "label": "Travel & Exploration",
          "text": "Discovering new destinations, cultures, places and experiences."
      },
      {
          "id": "nature",
          "emoji": "🐾",
          "label": "Animals & Nature",
          "text": "My appreciation for animals, wildlife, animal care and the natural world."
      },
      {
          "id": "growth",
          "emoji": "💻",
          "label": "Personal & Professional Growth",
          "text": "Developing new skills, exploring opportunities and building a future that reflects my ambitions."
      },
      {
          "id": "lifestyle",
          "emoji": "🌱",
          "label": "Lifestyle & Experiences",
          "text": "Everyday moments, new connections, challenges and the little things that make life meaningful."
      }
  ],

  hero: {
    badge: "Travel · Animals · Lifestyle · Exploration",
    headline: ["Beyond", "the Wild."], // shown big, line 2 in italic
    intro: "Explore beyond the ordinary. Capture what matters. Experience more.",
    cta: "Read the journal", // main button, goes to the journal
    secondaryLabel: "About", // outlined button, goes to About
    // PLACEHOLDER — wide cover picture (landscape, JPG, PNG or WebP). Swap it for a photograph of your own.
    cover: "assets/placeholders/hero.jpg",
    coverAlt: "Snow-covered peaks and a dark forest under the Milky Way, with a meteor in the sky",
    // Handwritten-style line under the polaroid (a piece of the closing line).
    caption: "Live beyond the familiar.",
    // The ticket on the cover lists the journal notes that are still upcoming. Set listTitle to null to hide it.
    listTitle: "Coming up",
  },

  // About — Omar's own words, kept as written. The four cards are the pillars above.
  about: {
    eyebrow: "About",
    heading: ["The person behind the journey."],
    before: [
      "Hey, welcome! I’m the person behind Beyond the Wild.",
      "I’m someone with a passion for exploring, discovering new things and making the most out of life. I believe the world has so much more to offer than what we see in our everyday surroundings, and I’m always curious about what lies beyond the familiar.",
      "My journey has brought me to new places, different cultures and unexpected experiences. Currently, I’m starting a new chapter in Portugal, where I’m building a new life, discovering new opportunities and embracing everything that comes with stepping outside my comfort zone."
  ],
    cardsLabel: "A few things that define my journey:",
    after: [
      "Beyond the Wild is more than just a travel page. It’s a personal collection of experiences, stories, lessons and moments that make up my journey.",
      "I want to share the beautiful moments, but also the reality behind them. The unexpected challenges, the things I learn, the people I meet and the experiences that shape who I become along the way.",
      "I don’t have everything figured out, and that’s exactly what makes this journey exciting.",
      "There’s always something new to discover, something to learn and another adventure waiting around the corner.",
      "This is my journey, and I’m glad you’re part of it."
  ],
    signoff: "🌿 Let’s explore beyond the familiar.",
  },

  journal: {
    eyebrow: "Journal",
    heading: ["From the", "journal."],
    // The Life in Portugal chapter lives here: the move, then the notes.
    intro: "I moved to Lisbon at the end of October 2026. Notes from the road and from that chapter.",
    moreLabel: "More stories",
    preview: 6,
    // Copy a post to add one. status: "upcoming" or "placeholder" when it is not a finished piece.
    // image is the card picture and the picture at the top of the story popup.
    // body is optional: an array of paragraphs shown in the popup. Leave it as []
    // until the story is written. Do not invent paragraphs. An empty body shows the
    // excerpt plus a short note that the full story is coming, with the Instagram link.
    soon: "The full story is coming soon. Follow along on Instagram.",
    posts: [
      {
          "title": "First impressions of Lisbon",
          "pillar": "lifestyle",
          "excerpt": "The light sits lower than I expected, and the hills do the rest.",
          "date": "November 2026",
          "minutes": 4,
          "image": "assets/placeholders/stories/lisbon.jpg",
          "alt": "A yellow tram on a cobbled street in Lisbon, signed for Estrela",
          "body": []
      },
      {
          "title": "Samsun, in the notebook",
          "pillar": "travel",
          "excerpt": "A Black Sea city that does not perform for visitors. Notes, not a highlight reel.",
          "date": "Earlier",
          "minutes": 6,
          "image": "assets/placeholders/stories/samsun.jpg",
          "alt": "Samsun at sunset, the city on the far shore under an orange sky",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "A castle in Lisbon",
          "pillar": "travel",
          "excerpt": "Stone above the roofs, once I have walked it enough times to tell the truth.",
          "date": "Soon",
          "minutes": 5,
          "image": "assets/placeholders/gallery/porto-after-dark.jpg",
          "alt": "The Dom Luís I Bridge lit at dusk over the river in Porto, standing in for a Lisbon castle note",
          "status": "upcoming",
          "body": []
      },
      {
          "title": "The gardens",
          "pillar": "lifestyle",
          "excerpt": "The gardens I keep going back to, season by season.",
          "date": "Soon",
          "minutes": 4,
          "image": "assets/placeholders/gallery/the-planted-walk.jpg",
          "alt": "A garden path between flowering hedges",
          "status": "upcoming",
          "body": []
      },
      {
          "title": "First day at work",
          "pillar": "growth",
          "excerpt": "How a working life actually fits into a new city.",
          "date": "Soon",
          "minutes": 5,
          "image": "assets/placeholders/gallery/the-page-unfinished.jpg",
          "alt": "A fountain pen writing on lined paper",
          "status": "upcoming",
          "body": []
      },
      {
          "title": "The quiet work of care",
          "pillar": "nature",
          "excerpt": "Animal care, up close: patience, routine, and the hour that stays quiet.",
          "date": "Earlier",
          "minutes": 3,
          "image": "assets/placeholders/gallery/the-quiet-work-of-care.jpg",
          "alt": "Two guinea pigs eating carrot on a wooden floor",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "Gold in the grass",
          "pillar": "nature",
          "excerpt": "A watch in warm grass, before anything decides to move.",
          "date": "Earlier",
          "minutes": 3,
          "image": "assets/placeholders/gallery/gold-in-the-grass.jpg",
          "alt": "A lion standing in green grass",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "Sun on the valley",
          "pillar": "travel",
          "excerpt": "Light breaking through cloud over a green valley.",
          "date": "Earlier",
          "minutes": 3,
          "image": "assets/placeholders/gallery/sun-on-the-valley.jpg",
          "alt": "Sunlight breaking through cloud over a green mountain valley",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "The path up",
          "pillar": "travel",
          "excerpt": "Some days the only plan is the path.",
          "date": "Earlier",
          "minutes": 4,
          "image": "assets/placeholders/gallery/the-path-up.jpg",
          "alt": "A person hiking along a high mountain path",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "A night with the trees",
          "pillar": "lifestyle",
          "excerpt": "A lit tent, and the quiet after the day stops performing.",
          "date": "Earlier",
          "minutes": 3,
          "image": "assets/placeholders/gallery/a-night-with-the-trees.jpg",
          "alt": "A lit tent among trees at night",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "The long shelf",
          "pillar": "growth",
          "excerpt": "What I am learning, one book and one skill at a time.",
          "date": "Earlier",
          "minutes": 4,
          "image": "assets/placeholders/gallery/the-long-shelf.jpg",
          "alt": "Bookshelves in a library, with a row of hanging bulbs",
          "status": "placeholder",
          "body": []
      },
      {
          "title": "A red pause",
          "pillar": "nature",
          "excerpt": "The moment just before an animal decides you are not a threat.",
          "date": "Earlier",
          "minutes": 3,
          "image": "assets/placeholders/gallery/a-red-pause.jpg",
          "alt": "A red fox looking toward the camera",
          "status": "placeholder",
          "body": []
      }
  ],
  },

  contact: {
    eyebrow: "Instagram",
    heading: ["Follow &", "collaborate."],
    text: "Follow the journey or send a DM for collaborations.",
  },

  // Instagram is the only profile. Follow and collaborations both use this link.
  socials: [
    {
      network: "instagram",
      label: "@beyondthewild.journey",
      url: "https://www.instagram.com/beyondthewild.journey",
      verb: "Follow",
    },
  ],

  footer: {},

  // Section names in the top menu.
  nav: { about: "About", journal: "Journal", contact: "Follow" },
};
