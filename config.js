// ─────────────────────────────────────────────────────────────────────────────
//  config.js — the ONLY file you need to edit to make this site yours.
//  (Travel & lifestyle edition of the portfolio template.)
//
//  • Edit the text between the quotes. Keep the commas and brackets in place.
//  • Plain text only (no HTML). "&" and quotes are escaped for you.
//  • Add or remove items in any list: focus cards, values, socials, …
//  • Leave a section out (delete it, or set it to null) and it disappears from the page.
//  • After saving, the page is rebuilt automatically on GitHub (≈30 s), or run
//    "node build.js" on your computer. See README.md.
// ─────────────────────────────────────────────────────────────────────────────
module.exports = {
  // Language code for the <html lang=""> attribute, e.g. "en", "nl", "de".
  lang: "en",

  // Your name. Used in the page title, logo alt text, footer and search-engine data.
  name: "Your Name",

  // Highlight colour for buttons, labels and links. The page is light (sand/cream), so pick a
  // colour that is rich enough to read: deep coral, terracotta, teal, plum, forest …
  // Text on buttons switches between white and dark automatically, and a darker shade
  // of your colour is used for small text so it stays readable (WCAG AA).
  // Examples: "#B5451F" terracotta (default) · "#0F7B6C" lagoon · "#9B3D6B" plum · "#2F6B3F" jungle
  accent: "#B5451F",

  // Your profile photo: square, at least 600×600 px works best. JPG, PNG, WebP or SVG.
  // It appears as the polaroid in the hero, in the top bar and as the favicon.
  // Drop the file in the assets/ folder and put its path here.
  // (The default is a generic placeholder avatar. Replace it!)
  photo: "assets/photo.svg",

  // Search engines and link previews (WhatsApp, LinkedIn, iMessage, X …).
  seo: {
    title: "Your Name — Traveller & storyteller",
    description: "Your Name is a traveller and storyteller. Stories, places and routes from around the world, in one or two sentences (max ~155 characters).",
    // Full address of your live site, e.g. "https://yourname.github.io/portfolio/".
    // Leave empty on GitHub Pages: it is detected from your repository automatically.
    // Set it yourself if you use a custom domain (e.g. "https://yourname.com/").
    url: "",
  },

  // Top of the page.
  hero: {
    badge: "Traveller & storyteller",
    headline: ["Collecting places.", "Telling stories."], // shown big, line 2 in italic
    intro: "A short introduction in one or two sentences: who you are, where you have been and what keeps you moving.",
    // Wide cover picture under the headline (landscape, at least 1600×700 px; JPG, PNG, WebP or SVG).
    // Set to null to hide it. The default is a generated sunset illustration. Replace it!
    cover: "assets/cover.svg",
    coverAlt: "Illustration of a sunset over mountains and the sea",
    secondaryLabel: "About me", // text of the second (outlined) button
    caption: "Your Name, somewhere new", // handwritten-style line under your polaroid
    // The "itinerary" card on the cover (3–5 items look best).
    listTitle: "Itinerary",
    list: [
      { title: "Slow travel", note: "Long stays" },
      { title: "Food & markets", note: "Local flavours" },
      { title: "Photography", note: "Light & people" },
      { title: "Writing", note: "Stories & guides" },
    ],
  },

  about: {
    eyebrow: "About me",
    heading: ["Your Name.", "Curious. Restless. Grateful."],
    // The first paragraph is shown larger as a lead. Add as many as you like.
    paragraphs: [
      "This is the lead paragraph. Introduce yourself in a sentence or two: where you are from, where you are now. It is shown in larger type.",
      "Add a second paragraph about how you travel, the trips that changed you and what you want to share. Replace all of this text with your own story.",
      "A third paragraph can cover how people can work with you, follow your journeys or ask for travel tips.",
    ],
    // Set quote to null to hide it.
    quote: { label: "My travel motto:", text: "Write one memorable sentence here." },
  },

  // OPTIONAL: places you have been (or want to go). Set places to null to hide the section.
  // Each place: name, note (e.g. the country), year (optional), image (optional photo path;
  // without one a colourful postcard-style card is shown).
  places: {
    eyebrow: "Destinations",
    heading: ["Places I have been.", "And where next."],
    intro: "A few stops from the map, with more to come.",
    items: [
      { name: "Lisbon", note: "Portugal", year: "2023" },
      { name: "Kyoto", note: "Japan", year: "2024" },
      { name: "Oaxaca", note: "Mexico", year: "2024" },
      { name: "Cape Town", note: "South Africa", year: "2025" },
      { name: "Reykjavík", note: "Iceland", year: "Next" },
    ],
  },

  focus: {
    eyebrow: "What I do",
    heading: ["Ways I explore.", "What I care about."],
    intro: "One sentence that introduces the cards below.",
    // Any number of cards (4–6 look best).
    cards: [
      { title: "Slow travel", text: "Staying long enough to learn a place, one sentence." },
      { title: "Food & markets", text: "Eating my way through a city, one sentence." },
      { title: "Photography", text: "Chasing light and people on the road, one sentence." },
      { title: "Writing", text: "Turning trips into stories and guides, one sentence." },
    ],
    // Small pill under the cards. Set hobby to null to hide it.
    // Shown as a postage stamp. icon: "star" | "bike" | "camera" | "music" | "book" | "plane" | "compass"
    hobby: { label: "Off the clock", prefix: "Hobby", text: "Your hobby", icon: "compass" },
  },

  // Set values to null to hide the section.
  values: {
    eyebrow: "Values",
    heading: ["What I value.", "Four principles."],
    items: [
      { title: "Curiosity", text: "Ask questions, take the side street, say yes to the unknown." },
      { title: "Respect", text: "Travel lightly and leave places better than you found them." },
      { title: "Connection", text: "The best souvenirs are the people you meet along the way." },
      { title: "Slowness", text: "Stay a little longer. The good stuff happens after day three." },
    ],
  },

  // Big statement lines. Set philosophy to null to hide the section.
  philosophy: {
    eyebrow: "Motto",
    lines: ["Go far.", "Stay curious.", "Travel light.", "Come home changed."],
  },

  contact: {
    eyebrow: "Contact",
    heading: ["Follow along.", "Let's connect."],
    text: "One sentence that tells visitors where to find you, for collaborations, tips or just a hello.",
  },

  // Your links. The FIRST one is the main call-to-action (top bar + hero button).
  // network: "instagram" | "linkedin" | "x" | "github" | "youtube" | "tiktok" | "email" | "website"
  // label:   the text shown on the card, e.g. "@yourhandle" or "you@example.com"
  // url:     the full link. For email you can write just the address.
  // verb:    optional button text, e.g. "Follow", "Connect", "Say hi" (sensible default per network)
  socials: [
    { network: "instagram", label: "@yourhandle", url: "https://www.instagram.com/yourhandle/" },
    { network: "linkedin", label: "Your Name", url: "https://www.linkedin.com/in/your-name/" },
    { network: "email", label: "you@example.com", url: "you@example.com" },
  ],

  footer: {
    slogan: "Your slogan or a line from the road.",
  },

  // Section names in the top menu (optional).
  nav: { about: "About", places: "Places", focus: "Focus", values: "Values", philosophy: "Motto", contact: "Contact" },
};
