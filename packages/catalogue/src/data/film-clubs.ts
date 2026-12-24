import { FilterId } from "../filters/types";
import type { FilterState } from "../filters/types";

/**
 * What a club is mostly about, which groups the clubs on `/film-clubs`. One
 * each: a club that fits two is filed where a reader browsing for it would
 * look first — Queer Horror Nights under queer, Sick Girl Films under horror.
 */
export type FilmClubKind =
  | "cult"
  | "world"
  | "queer"
  | "rare"
  | "community"
  | "experience";

/** Headings for each kind, in the order the index page lists them. */
export const FILM_CLUB_KINDS: { id: FilmClubKind; label: string }[] = [
  { id: "cult", label: "Cult, horror & trash" },
  { id: "world", label: "World cinema" },
  { id: "queer", label: "Queer & feminist" },
  { id: "rare", label: "Rare & rediscovered" },
  { id: "community", label: "Community & local" },
  { id: "experience", label: "Something different" },
];

export type FilmClub = {
  id: string;
  name: string;
  kind: FilmClubKind;
  url: string;
  aliases: string[];
  matchers: Partial<FilterState>[];
};

export const FILM_CLUBS: FilmClub[] = [
  {
    id: "acton-film-club",
    name: "Acton Film Club",
    kind: "community",
    url: "https://actonfilmclub.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Acton Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Acton Film Club" },
    ],
  },
  {
    id: "arab-film-club",
    name: "The Arab Film Club",
    kind: "world",
    url: "https://www.instagram.com/thearabfilmclub/",
    aliases: ["arabic-cinema-club"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Arab Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Arab Film Club" },
      { [FilterId.ShowingTitleSearch]: "Arabic Cinema Club" },
      { [FilterId.PerformanceNotesSearch]: "Arabic Cinema Club" },
    ],
  },
  {
    id: "bloody-mary-film-club",
    name: "Bloody Mary Film Club",
    kind: "cult",
    url: "https://www.facebook.com/thebmfc",
    aliases: ["bloody-mary"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Bloody Mary Film Club" },
      { [FilterId.ShowingTitleSearch]: "Bloody Mary" },
      { [FilterId.PerformanceNotesSearch]: "Bloody Mary Film Club" },
    ],
  },
  {
    id: "bar-trash",
    name: "Bar Trash",
    kind: "cult",
    url: "https://tokenhomo.com/bar-trash/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Bar Trash" },
      { [FilterId.PerformanceNotesSearch]: "Bar Trash" },
      // Known typo
      { [FilterId.ShowingTitleSearch]: "Bat Trash:" },
    ],
  },
  {
    id: "cinebug",
    name: "Cinebug",
    kind: "rare",
    url: "https://www.instagram.com/cinebugldn/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Cinebug" },
      { [FilterId.PerformanceNotesSearch]: "Cinebug" },
    ],
  },
  {
    id: "bounce-cinema",
    name: "Bounce Cinema",
    kind: "community",
    url: "https://www.bouncecinema.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Bounce Cinema" },
      { [FilterId.ShowingTitleSearch]: "Bounce Short Film" },
      { [FilterId.PerformanceNotesSearch]: "Bounce Cinema" },
    ],
  },
  {
    id: "distorted-frame",
    name: "Distorted Frame",
    kind: "rare",
    url: "https://www.instagram.com/distortedframefilmclub/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Distorted Frame" },
      { [FilterId.PerformanceNotesSearch]: "Distorted Frame" },
    ],
  },
  {
    id: "double-wonderful-events",
    name: "Double Wonderful Events",
    kind: "rare",
    url: "https://www.instagram.com/doublewonderfulevents/",
    aliases: ["double-wonderful"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Double Wonderful" },
      { [FilterId.PerformanceNotesSearch]: "Double Wonderful" },
      // One-off event at Hypha Studios, April 2026
      {
        [FilterId.ShowingTitleSearch]: "24 Hour Cinema",
        [FilterId.Venues]: ["hyphastudios.com-kentish-town"],
      },
    ],
  },
  {
    id: "ghibliotheque",
    name: "Ghibliotheque",
    kind: "world",
    url: "https://linktr.ee/ghibliotheque",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Ghibliotheque" },
      { [FilterId.PerformanceNotesSearch]: "Ghibliotheque" },
    ],
  },
  {
    id: "gothique-film-society",
    name: "Gothique Film Society",
    kind: "cult",
    url: "http://www.thegothiquefilmsociety.org.uk/",
    aliases: ["gothique"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Gothique Film Society" },
      { [FilterId.PerformanceNotesSearch]: "Gothique Film Society" },
    ],
  },
  {
    id: "japanese-film-club",
    name: "Japanese Film Club",
    kind: "world",
    url: "https://japanesefilm.club",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Japanese Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Japanese Film Club" },
    ],
  },
  {
    id: "kung-fu-cinema",
    name: "Kung Fu Cinema / Drunken Scorpion",
    kind: "cult",
    url: "https://www.instagram.com/kungfucinema/",
    aliases: ["Kung Fu Cinema", "Drunken Scorpion"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Kung Fu Cinema" },
      { [FilterId.ShowingTitleSearch]: "Drunken Scorpion" },
      { [FilterId.PerformanceNotesSearch]: "Drunken Scorpion" },
    ],
  },
  {
    id: "lost-reels",
    name: "Lost Reels",
    kind: "rare",
    url: "https://lostreels.co.uk/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Lost Reels" },
      { [FilterId.PerformanceNotesSearch]: "Lost Reels" },
    ],
  },
  {
    id: "new-east-cinema",
    name: "New East Cinema",
    kind: "world",
    url: "https://neweastcinema.co.uk",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "New East Cinema" },
      { [FilterId.PerformanceNotesSearch]: "New East Cinema" },
    ],
  },
  {
    id: "queer-horror-nights",
    name: "Queer Horror Nights",
    kind: "queer",
    url: "https://tokenhomo.com/queer-horror-nights/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Queer Horror Nights" },
      { [FilterId.ShowingTitleSearch]: "Queer Horror" },
    ],
  },
  {
    id: "pitchblack-playback",
    name: "Pitchblack Playback",
    kind: "experience",
    url: "https://pitchblackplayback.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Pitchblack Playback" },
      { [FilterId.ShowingTitleSearch]: "Pitchblack Premiere" },
      { [FilterId.ShowingTitleSearch]: "Pitchblack Mixtapes" },
      { [FilterId.ShowingTitleSearch]: "Pitchblack Pictures" },
      { [FilterId.PerformanceNotesSearch]: "Pitchblack Playback" },
    ],
  },
  {
    id: "rebel-reel",
    name: "Rebel Reel",
    kind: "rare",
    url: "https://www.rebelreelcineclub.com/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Rebel Reel" },
      { [FilterId.PerformanceNotesSearch]: "Rebel Reel" },
    ],
  },
  {
    id: "reel-talk",
    name: "Reel Talk",
    kind: "community",
    url: "https://eastcroydoncool.co.uk/reel-talk/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Reel Talk" },
      { [FilterId.PerformanceNotesSearch]: "Reel Talk" },
    ],
  },
  {
    id: "rio-feminist-film-group",
    name: "Rio Feminist Film Group",
    kind: "queer",
    url: "https://www.instagram.com/riofeminists/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Rio Feminist Film" },
      {
        [FilterId.ShowingTitleSearch]: "Feminist Film",
        [FilterId.Venues]: ["riocinema.org.uk"],
      },
    ],
  },
  {
    id: "richmond-film-society",
    name: "Richmond Film Society",
    kind: "world",
    url: "https://www.richmondfilmsoc.org.uk/",
    aliases: ["richmond"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Richmond Film Society" },
      { [FilterId.PerformanceNotesSearch]: "Richmond Film Society" },
    ],
  },
  {
    id: "violet-hour",
    name: "Violet Hour",
    kind: "cult",
    url: "https://www.instagram.com/violethour.cinema/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Violet Hour" },
      { [FilterId.PerformanceNotesSearch]: "Violet Hour" },
    ],
  },
  {
    id: "wimbledon-film-club",
    name: "Wimbledon Film Club",
    kind: "world",
    url: "https://wimbledonfilmclub.co.uk",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Wimbledon Film Club" },
      { [FilterId.ShowingUrlSearch]: "wimbledonfilmclub" },
      { [FilterId.PerformanceNotesSearch]: "Wimbledon Film Club" },
    ],
  },
  {
    id: "category-h-film-club",
    name: "Category H Film Club",
    kind: "cult",
    url: "https://www.instagram.com/categoryhfilms/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Category H" },
      { [FilterId.PerformanceNotesSearch]: "Category H Film Club" },
      { [FilterId.ShowingTitleSearch]: "RIO FOREVER / NEVER EVER" },
    ],
  },
  {
    id: "sapphic-cinema",
    name: "Sapphic Cinema",
    kind: "queer",
    url: "https://16collective.org",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Sapphic Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Sapphic Cinema" },
    ],
  },
  {
    id: "cine-real",
    name: "Cine Real",
    kind: "rare",
    url: "https://www.cine-real.com",
    aliases: ["Cine-Real"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Cine Real" },
      { [FilterId.ShowingTitleSearch]: "Cine-Real" },
      { [FilterId.PerformanceNotesSearch]: "Cine Real" },
      { [FilterId.PerformanceNotesSearch]: "Cine-Real" },
    ],
  },
  {
    id: "pink-palace",
    name: "Pink Palace",
    kind: "queer",
    url: "https://www.riocinema.org.uk/pink-palace/",
    aliases: [],
    matchers: [
      {
        [FilterId.ShowingTitleSearch]: "Pink Palace",
        [FilterId.Venues]: ["riocinema.org.uk"],
      },
      { [FilterId.PerformanceNotesSearch]: "Pink Palace" },
    ],
  },
  {
    id: "funeral-parade",
    name: "Funeral Parade",
    kind: "queer",
    url: "https://www.instagram.com/funeralparadepresents/",
    aliases: ["Funeral Parade Presents"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Funeral Parade" },
      { [FilterId.PerformanceNotesSearch]: "Funeral Parade" },
    ],
  },
  {
    id: "lexi-seniors-film-club",
    name: "Lexi Seniors' Film Club",
    kind: "community",
    url: "https://thelexicinema.co.uk",
    aliases: [],
    matchers: [
      {
        [FilterId.ShowingTitleSearch]: "Senior",
        [FilterId.Venues]: ["thelexicinema.co.uk"],
      },
    ],
  },
  {
    id: "supakino",
    name: "Supakino",
    kind: "world",
    url: "https://www.supakino.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Supakino" },
      { [FilterId.PerformanceNotesSearch]: "Supakino" },
    ],
  },
  {
    id: "sick-girl-films",
    name: "Sick Girl Films",
    kind: "cult",
    url: "https://www.instagram.com/sickgirlfilms",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Sick Girl Films" },
      { [FilterId.PerformanceNotesSearch]: "Sick Girl Films" },
    ],
  },
  {
    id: "sincerely-camp",
    name: "Sincerely Camp",
    kind: "cult",
    url: "https://www.instagram.com/sincerelycamp",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Sincerely Camp" },
      { [FilterId.PerformanceNotesSearch]: "Sincerely Camp" },
    ],
  },
  {
    id: "siren-screen",
    name: "Siren Screen",
    kind: "cult",
    url: "https://www.instagram.com/siren.screen",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Siren Screen" },
      { [FilterId.PerformanceNotesSearch]: "Siren Screen" },
    ],
  },
  {
    id: "offbeat-folk-film-club",
    name: "OffBeat Folk Film Club",
    kind: "rare",
    url: "https://offbeat.film/",
    aliases: ["OffBeat"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "OffBeat Presents" },
      { [FilterId.ShowingTitleSearch]: "OffBeat:" },
      { [FilterId.PerformanceNotesSearch]: "OffBeat Folk Film Club" },
    ],
  },
  {
    id: "transmissions",
    name: "Transmissions",
    kind: "queer",
    url: "https://www.instagram.com/wearetransmissions",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Transmissions presents" },
      { [FilterId.ShowingTitleSearch]: " x Transmissions" },
    ],
  },
  {
    id: "video-bazaar",
    name: "Video Bazaar",
    kind: "cult",
    url: "https://www.instagram.com/videobazaarpresents",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Video Bazaar" },
      { [FilterId.PerformanceNotesSearch]: "Video Bazaar" },
    ],
  },
  {
    id: "jellied-reels",
    name: "Jellied Reels",
    kind: "rare",
    url: "https://www.jellied-reels.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "presented by Jellied Reels" },
      { [FilterId.ShowingTitleSearch]: "Jellied Reels presents" },
      { [FilterId.PerformanceNotesSearch]: "Jellied Reels" },
    ],
  },
  {
    id: "frame-by-frame",
    name: "Frame By Frame",
    kind: "community",
    url: "https://www.instagram.com/frame_by_frame_cinema/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Frame By Frame" },
      { [FilterId.PerformanceNotesSearch]: "Frame By Frame" },
    ],
  },
  {
    id: "trash-film-club",
    name: "Trash Film Club",
    kind: "cult",
    url: "https://www.instagram.com/trash.film.club/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Trash Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Trash Film Club" },
    ],
  },
  {
    id: "waltham-forest-cinema-project",
    name: "Waltham Forest Cinema Project",
    kind: "community",
    url: "https://walthamforestcinemaproject.com",
    aliases: ["WFCP"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Waltham Forest Cinema Project" },
      { [FilterId.PerformanceNotesSearch]: "Waltham Forest Cinema Project" },
    ],
  },
  {
    id: "midweek-cinema",
    name: "Midweek Cinema",
    kind: "community",
    url: "https://midweekcinema.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Midweek Cinema" },
      { [FilterId.ShowingUrlSearch]: "midweekcinema" },
      { [FilterId.PerformanceNotesSearch]: "Midweek Cinema" },
    ],
  },
  {
    id: "club-des-femmes",
    name: "Club des Femmes",
    kind: "queer",
    url: "https://clubdesfemmes.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "CDF x " },
      { [FilterId.ShowingTitleSearch]: "Club des Femmes" },
      { [FilterId.PerformanceNotesSearch]: "Club des Femmes" },
    ],
  },
  {
    id: "taste-film",
    name: "Taste Film",
    kind: "experience",
    url: "https://www.tastefilm.co.uk",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Taste Film" },
      { [FilterId.PerformanceNotesSearch]: "Taste Film" },
    ],
  },
  {
    id: "lucilas-film-club",
    name: "Lucila's Film Club",
    kind: "queer",
    url: "https://www.instagram.com/lucilasfilmclub/",
    aliases: ["lucila-safdie-film-club"],
    matchers: [
      // Press and listings split between "Lucila's Film Club" and "Lucila
      // Safdie Film Club"; search normalisation strips punctuation but not the
      // possessive "s", so both spellings need their own matcher.
      { [FilterId.ShowingTitleSearch]: "Lucila's Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Lucila's Film Club" },
      { [FilterId.ShowingTitleSearch]: "Lucila Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Lucila Film Club" },
      { [FilterId.ShowingTitleSearch]: "Lucila Safdie" },
      { [FilterId.PerformanceNotesSearch]: "Lucila Safdie" },
    ],
  },
  {
    id: "deeper-into-movies",
    name: "Deeper Into Movies",
    kind: "rare",
    url: "https://deepermovies.com",
    aliases: [],
    matchers: [
      // Everyman puts the club in the title; DICE listings for The Haggerston
      // carry it only in the performance notes ("Presented by Deeper Into
      // Movies"), with the film's own title as the showing title.
      { [FilterId.ShowingTitleSearch]: "Deeper Into Movies" },
      { [FilterId.PerformanceNotesSearch]: "Deeper Into Movies" },
    ],
  },
  {
    id: "never-watching-movies",
    name: "Never Watching Movies",
    kind: "world",
    url: "https://www.instagram.com/neverwatchingmovies/",
    aliases: ["neverwatchingmovies"],
    matchers: [
      // Listings style the name both ways — "Never Watching Movies presents"
      // at the Rio, "NEVERWATCHINGMOVIES x …" for collaborations elsewhere —
      // but search normalisation strips spaces, so one matcher covers both.
      { [FilterId.ShowingTitleSearch]: "Never Watching Movies" },
      { [FilterId.PerformanceNotesSearch]: "Never Watching Movies" },
    ],
  },
  {
    id: "witch-of-popcorn",
    name: "The Witch Of Popcorn",
    kind: "experience",
    url: "https://linktr.ee/witchofpopcorn",
    aliases: ["witchofpopcorn"],
    matchers: [
      // The club styles itself "The Witch Of Popcorn" in listings and
      // "@witchofpopcorn" everywhere else; search normalisation strips spaces,
      // so one matcher covers both.
      { [FilterId.ShowingTitleSearch]: "Witch of Popcorn" },
      { [FilterId.PerformanceNotesSearch]: "Witch of Popcorn" },
    ],
  },
  {
    id: "korean-film-club",
    name: "Korean Film Club",
    kind: "world",
    url: "https://koreanfilm.club",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Korean Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Korean Film Club" },
    ],
  },
  {
    id: "ai-movie-club",
    name: "AI Movie Club",
    kind: "experience",
    url: "https://aimc.ii.inc",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "AI Movie Club" },
      { [FilterId.PerformanceNotesSearch]: "AI Movie Club" },
    ],
  },
  {
    id: "anti-brainrot-club",
    name: "ANTI-BRAINROT CLUB",
    kind: "community",
    url: "https://www.instagram.com/abrc.london/",
    aliases: ["abrc"],
    matchers: [
      // Luma listings lead with the acronym ("ABRC FILM CLUB & DISCUSSION: …",
      // "ABRC: THE VAMPIRE DIARIES SCREENING"); the full name is kept for
      // anything that spells it out. "abrc" appears nowhere else in the data.
      { [FilterId.ShowingTitleSearch]: "ABRC" },
      { [FilterId.PerformanceNotesSearch]: "ABRC" },
      { [FilterId.ShowingTitleSearch]: "Anti-Brainrot Club" },
      { [FilterId.PerformanceNotesSearch]: "Anti-Brainrot Club" },
    ],
  },
  {
    id: "deptford-cinema",
    name: "Deptford Cinema",
    kind: "community",
    url: "https://deptfordcinema.org",
    aliases: [],
    matchers: [
      // Host venues credit the screenings in performance notes ("Presented by
      // Deptford Cinema"); the title matcher covers any that lead with it.
      { [FilterId.ShowingTitleSearch]: "Deptford Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Deptford Cinema" },
    ],
  },
  {
    id: "london-australian-film-society",
    name: "London Australian Film Society",
    kind: "world",
    url: "https://www.londonaustfilm.com",
    aliases: ["lafs"],
    matchers: [
      // Listings lead with the initials ("LAFS PRESENTS: …"). "lafs" appears
      // nowhere else in the data. The festival's "LAFF" screenings belong to
      // the London Australian Film Festival, not here.
      { [FilterId.ShowingTitleSearch]: "LAFS" },
      { [FilterId.PerformanceNotesSearch]: "LAFS" },
      { [FilterId.ShowingTitleSearch]: "London Australian Film Society" },
      { [FilterId.PerformanceNotesSearch]: "London Australian Film Society" },
    ],
  },
  {
    id: "window-seat-cinema-club",
    name: "Window Seat Cinema Club",
    kind: "world",
    url: "https://www.windowseatcinema.com",
    aliases: ["window-seat-cinema", "window-seat"],
    matchers: [
      // Host venues credit the screenings in performance notes ("Presented by
      // Window Seat Cinema Club"). "Window Seat Cinema" rather than "Window
      // Seat", which is also the title of more than one film.
      { [FilterId.ShowingTitleSearch]: "Window Seat Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Window Seat Cinema" },
    ],
  },
  {
    id: "kinoema",
    name: "Kinoema",
    kind: "community",
    url: "https://www.instagram.com/accessiblescreenings/",
    aliases: ["kinoema-accessible-screenings"],
    matchers: [
      // Venues list the screenings as "Kinoema presents: …".
      { [FilterId.ShowingTitleSearch]: "Kinoema" },
      { [FilterId.PerformanceNotesSearch]: "Kinoema" },
    ],
  },
  {
    id: "feminist-fightback-film-club",
    name: "Feminist Fightback Film Club",
    kind: "queer",
    url: "https://www.feministfightback.org.uk/events/category/feminist-fightback-film-club/",
    aliases: ["feminist-fightback"],
    matchers: [
      // Billed as "Feminist Fightback Film Club presents: …", and as often
      // "Filmclub" in one word, so the collective's name alone is matched.
      { [FilterId.ShowingTitleSearch]: "Feminist Fightback" },
      { [FilterId.PerformanceNotesSearch]: "Feminist Fightback" },
    ],
  },
  {
    id: "haringey-community-cinema",
    name: "Haringey Community Cinema",
    kind: "community",
    url: "https://haringeycommunitycinema.uk",
    aliases: ["hcc"],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Haringey Community Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Haringey Community Cinema" },
      // Eventbrite listings are often headed "HCC …". Too short to match
      // across London, so only at the Haringey venues they screen at.
      {
        [FilterId.ShowingTitleSearch]: "HCC",
        [FilterId.Venues]: [
          "antwerparms.co.uk",
          "lordshiphub.org",
          "allgoodbookshop.co.uk",
          "bridgerenewaltrust.org.uk-chestnuts-community-centre",
        ],
      },
    ],
  },
  {
    id: "passenger-cinema",
    name: "Passenger Cinema",
    kind: "world",
    url: "https://passengercinema.com",
    aliases: [],
    matchers: [
      // Luma credits the host as "Hosted by Passenger Cinema"; the titles
      // name the country rather than the club ("Turkmen Evening").
      { [FilterId.ShowingTitleSearch]: "Passenger Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Passenger Cinema" },
    ],
  },
  {
    id: "fashion-film-club",
    name: "Fashion Film Club",
    kind: "experience",
    url: "https://www.instagram.com/thefashionfilmclub/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Fashion Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Fashion Film Club" },
    ],
  },
  {
    id: "cine-brazil",
    name: "Cine Brazil",
    kind: "world",
    url: "https://www.cinebrazil.org",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Cine Brazil" },
      { [FilterId.PerformanceNotesSearch]: "Cine Brazil" },
    ],
  },
  {
    id: "beyond-kino",
    name: "Beyond Kino",
    kind: "world",
    url: "https://www.instagram.com/beyond.kino/",
    aliases: [],
    matchers: [
      // Its screenings are at the Liszt Institute, sold on Eventbrite and
      // titled "Beyond Kino presents: <film> (<year>)".
      { [FilterId.ShowingTitleSearch]: "Beyond Kino" },
      { [FilterId.PerformanceNotesSearch]: "Beyond Kino" },
    ],
  },
  {
    id: "stow-film-lounge",
    name: "Stow Film Lounge",
    kind: "community",
    url: "https://www.stowfilmlounge.com",
    aliases: [],
    matchers: [
      // Its screenings come from its own site, where every one books through
      // a /buytickets/ page on its domain or, when free, links to /wescreen.
      // The titles are the film's alone.
      { [FilterId.ShowingUrlSearch]: "stowfilmlounge.com" },
      { [FilterId.ShowingTitleSearch]: "Stow Film Lounge" },
      { [FilterId.PerformanceNotesSearch]: "Stow Film Lounge" },
    ],
  },
  {
    id: "twickenham-cinema-club",
    name: "Twickenham Cinema Club",
    kind: "community",
    url: "https://twickenhamcinemaclub.co.uk",
    aliases: [],
    matchers: [
      // Its screenings come from Billetto, whose titles are the film's alone
      // and which names the club as the organiser: "Hosted by twickenham
      // cinema club".
      { [FilterId.ShowingTitleSearch]: "Twickenham Cinema Club" },
      { [FilterId.PerformanceNotesSearch]: "Twickenham Cinema Club" },
    ],
  },
  {
    id: "goodfilmhunting",
    name: "GoodFilmHunting",
    kind: "community",
    url: "https://clyx.com/community/goodfilmhunting",
    aliases: [],
    matchers: [
      // Its screenings come from Clyx, titled by number ("GoodFilmHunting
      // #7") and noted "Presented by GoodFilmHunting".
      { [FilterId.ShowingTitleSearch]: "GoodFilmHunting" },
      { [FilterId.PerformanceNotesSearch]: "GoodFilmHunting" },
    ],
  },
  {
    id: "morland-estate-film-club",
    name: "Morland Estate Film Club",
    kind: "community",
    url: "https://www.instagram.com/morlandestatefilmclub/",
    aliases: [],
    matchers: [
      // Its screenings come from Eventbrite, put on by Blue Sera Films at
      // Morland Community Hall and titled "Morland Estate Film Club <film>".
      { [FilterId.ShowingTitleSearch]: "Morland Estate Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Morland Estate Film Club" },
    ],
  },
  {
    id: "splicd-cinema",
    name: "SplicD Cinema",
    kind: "rare",
    url: "https://www.splicdcine.com/",
    aliases: [],
    matchers: [
      // Its screenings come from OutSavvy at The Haggerston, titled after the
      // film and noted "Presented by SplicD Cinema".
      { [FilterId.ShowingTitleSearch]: "SplicD Cinema" },
      { [FilterId.PerformanceNotesSearch]: "SplicD Cinema" },
    ],
  },
  {
    id: "goat-film-club",
    name: "G.O.A.T Film Club",
    kind: "community",
    url: "https://www.goatfilmclub.com/",
    aliases: [],
    matchers: [
      // The Electric Cinema Portobello titles its nights "G.O.A.T Film Club
      // presents …", with the dots; the undotted spelling is matched too.
      { [FilterId.ShowingTitleSearch]: "G.O.A.T Film Club" },
      { [FilterId.PerformanceNotesSearch]: "G.O.A.T Film Club" },
      { [FilterId.ShowingTitleSearch]: "GOAT Film Club" },
      { [FilterId.PerformanceNotesSearch]: "GOAT Film Club" },
    ],
  },
  {
    id: "beloved-film-club",
    name: "Beloved Film Club",
    kind: "community",
    url: "https://www.belovedfilms.co.uk/film-club/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Beloved Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Beloved Film Club" },
    ],
  },
  {
    id: "wilderlight-cinema",
    name: "Wilderlight Cinema",
    kind: "experience",
    url: "https://www.wilderlightcinema.com",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Wilderlight" },
      { [FilterId.PerformanceNotesSearch]: "Wilderlight" },
    ],
  },
  {
    id: "mascara-film-club",
    name: "Mascara Film Club",
    kind: "experience",
    url: "https://mascarafilmclub.co.uk/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Mascara Film Club" },
      { [FilterId.PerformanceNotesSearch]: "Mascara Film Club" },
    ],
  },
  {
    id: "yellow-magic-cinema",
    name: "Yellow Magic Cinema",
    kind: "world",
    url: "https://www.instagram.com/yellowmagiccinema/",
    aliases: [],
    matchers: [
      { [FilterId.ShowingTitleSearch]: "Yellow Magic Cinema" },
      { [FilterId.PerformanceNotesSearch]: "Yellow Magic Cinema" },
      // Genesis has also listed it as "... Presented by YMC"
      { [FilterId.ShowingTitleSearch]: "Presented by YMC" },
    ],
  },
];
