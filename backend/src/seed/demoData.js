// Demo data so the app always has a realistic, current calendar to show.
//
// Events are generated relative to today: from 45 days ago to about 13 months ahead. Running the seed again
// (it runs on every server start when SEED_DEMO_DATA=true, and once a day after that) adds the newly
// in-range events and removes ones that have aged out, so the demo never runs out of upcoming events.
// Only events marked isDemo are touched; events published through the app are left alone.

import bcrypt from "bcrypt";
import Event from "../models/Event.js";
import Notification from "../models/Notification.js";
import User from "../models/user-model.js";

export const DEMO_PASSWORD = "gohuskies";

export const demoUsers = [
    { name: "John Doe", email: "john.doe@clubhub.example", role: "student" },
    { name: "Chess Club Admin", email: "chess.club@clubhub.example", role: "clubAdmin" },
    { name: "Platform Admin", email: "admin@clubhub.example", role: "platformAdmin" },
];

const DAYS_BACK = 45;
const DAYS_AHEAD = 400;

// ---------------------------------------------------------------- calendar helpers

const TZ = "America/New_York";
const DAY_MS = 86_400_000;

// Offset between Boston local time and UTC at a given instant (handles daylight saving).
const bostonOffsetMs = (utcMs) => {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TZ, hourCycle: "h23",
        year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(utcMs));
    const get = (type) => Number(parts.find((p) => p.type === type).value);
    return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - utcMs;
};

// A wall-clock time in Boston, as a real Date
const bostonTime = ({ y, m, d }, [hour, minute]) => {
    const asIfUtc = Date.UTC(y, m - 1, d, hour, minute);
    const firstGuess = asIfUtc - bostonOffsetMs(asIfUtc);
    return new Date(asIfUtc - bostonOffsetMs(firstGuess));
};

const dayNumber = ({ y, m, d }) => Date.UTC(y, m - 1, d) / DAY_MS; // days since 1970-01-01
const fromDayNumber = (n) => {
    const dt = new Date(n * DAY_MS);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
};
const weekday = (day) => new Date(dayNumber(day) * DAY_MS).getUTCDay(); // 0 = Sunday
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

// nth weekday of a month (n = -1 for the last one)
const nthWeekday = (y, m, wd, n) => {
    if (n === -1) {
        const last = daysInMonth(y, m);
        return { y, m, d: last - ((weekday({ y, m, d: last }) - wd + 7) % 7) };
    }
    const first = weekday({ y, m, d: 1 });
    return { y, m, d: 1 + ((wd - first + 7) % 7) + (n - 1) * 7 };
};
const nthOfMonth = (day) => Math.ceil(day.d / 7);
const isLastOfMonth = (day) => day.d + 7 > daysInMonth(day.y, day.m);

const SUN = 0, MON = 1, TUE = 2, WED = 3, THU = 4, FRI = 5, SAT = 6;

// Breaks when regular club meetings don't happen
const inBreak = (day) => {
    const n = dayNumber(day);
    const thanksgiving = dayNumber(nthWeekday(day.y, 11, THU, 4));
    const springBreak = dayNumber(nthWeekday(day.y, 3, SAT, 1)); // the week after the first Saturday of March
    return (n >= thanksgiving - 3 && n <= thanksgiving + 3) || (n > springBreak && n <= springBreak + 8);
};

const seasons = {
    semester: ({ m, d }) =>
        (m === 1 && d >= 12) || m === 2 || m === 3 || (m === 4 && d <= 24) ||
        (m === 9 && d >= 4) || m === 10 || m === 11 || (m === 12 && d <= 10),
    summer: ({ m, d }) => (m === 5 && d >= 12) || m === 6 || m === 7 || (m === 8 && d <= 22),
    year: ({ m, d }) => !(m === 12 && d >= 18) && !(m === 1 && d <= 6),
};

// ---------------------------------------------------------------- the catalogue

const L = {
    curry: "Curry Student Center",
    ballroom: "Curry Student Center Ballroom",
    afterhours: "Afterhours, Curry Student Center",
    snell: "Snell Library",
    isec: "ISEC Auditorium",
    exp: "EXP, Northeastern University",
    raytheon: "Raytheon Amphitheater, Egan Research Center",
    blackman: "Blackman Auditorium, Ell Hall",
    marino: "Marino Recreation Center",
    cabot: "Cabot Physical Education Center",
    matthews: "Matthews Arena",
    quad: "Krentzman Quad",
    centennial: "Centennial Common",
    wvh: "West Village H",
    wvf: "West Village F",
    carter: "Carter Field",
    shillman: "Shillman Hall",
};

// Regular club meetings. `variants` rotate so repeat events aren't identical.
const series = [
    {
        every: 2, weekday: THU, time: [19, 0], season: "semester", category: "cultural", location: L.curry,
        name: "Chess Club Blitz Night",
        description: "Five-minute games, a rotating ladder and free pizza. Bring a board if you have one; we have plenty if you don't. All levels welcome, including people who only just learned how the knight moves.",
    },
    {
        every: 2, weekday: WED, time: [18, 30], season: "semester", category: "academic", location: L.exp,
        name: (v) => `Husky Hack Night: ${v}`,
        variants: [
            "Build a Discord bot", "Intro to React", "Ship a portfolio site", "Contribute to open source",
            "Data viz with Python", "Make a game in one night", "APIs for beginners", "Deploy your first app",
        ],
        description: "A relaxed build night run by Husky Hackers. Mentors walk through the theme for 20 minutes, then everyone builds. Bring a laptop; no experience needed.",
    },
    {
        monthly: [2, TUE], time: [17, 30], season: "semester", category: "academic", location: L.isec,
        name: (v) => `Research Talk: ${v}`,
        variants: [
            "Robots that learn from people", "Climate data and coastal Boston", "Privacy in the apps you use every day",
            "The science of student sleep", "Designing cities for walking", "How vaccines are tested",
            "Bias in hiring algorithms", "What co-op teaches that classes can't",
        ],
        description: "A Northeastern researcher explains their work in plain language, followed by open Q&A. Hosted by the Undergraduate Research Club. Snacks after the talk.",
    },
    {
        monthly: [1, FRI], time: [15, 0], season: "semester", category: "cultural", location: L.ballroom,
        name: (v) => `International Coffee Hour: ${v}`,
        variants: [
            "Vietnam", "Brazil", "Nigeria", "India", "South Korea", "Mexico", "Ghana", "Türkiye", "Italy", "the Philippines",
        ],
        description: "Coffee, tea and snacks from this month's spotlight country, with students who grew up there sharing music, games and stories. A good place to meet people outside your major.",
    },
    {
        monthly: [-1, FRI], time: [20, 0], season: "semester", category: "cultural", location: L.afterhours,
        name: "Open Mic Night",
        description: "Music, poetry, stand-up and anything else you can do in five minutes. Sign-up sheet opens at 7:30. Come to perform or just to listen.",
    },
    {
        monthly: [3, WED], time: [19, 30], season: "semester", category: "cultural", location: L.wvf,
        name: (v) => `Film Society: ${v}`,
        variants: [
            "Boston on screen", "Animated classics", "Sci-fi double feature", "Documentaries that changed things",
            "International cinema night", "Cult comedies", "Student shorts showcase", "Movies about college",
        ],
        description: "A screening picked by the Film Society, with a short discussion afterwards for anyone who wants to stay. Free popcorn.",
    },
    {
        monthly: [2, MON], time: [20, 0], season: "semester", category: "sports", location: L.marino,
        name: "Intramural Basketball League Night",
        description: "Weekly league games for registered intramural teams, plus a pickup court for anyone who wants to play. Spectators welcome.",
    },
    {
        every: 2, weekday: SAT, time: [8, 0], season: "year", category: "sports", location: "Meet at Centennial Common",
        name: "Club Running: Saturday Long Run",
        description: "An easy-paced long run along the Charles River Esplanade with the Club Running team. Groups for 5, 8 and 10 miles, and nobody gets left behind.",
    },
    {
        every: 2, weekday: SUN, time: [10, 0], season: "summer", category: "sports", location: L.quad,
        name: "Yoga on the Quad",
        description: "An hour of all-levels yoga outdoors. Bring a mat or a towel. If it rains, we move inside to the Marino Recreation Center.",
    },
    {
        monthly: [1, MON], time: [12, 0], season: "semester", category: "academic", location: L.snell,
        name: "Women in Tech Lunch & Learn",
        description: "Lunch and an informal talk from an alum working in tech, followed by small-group conversations. Open to everyone who supports women in computing.",
    },
    {
        monthly: [3, THU], time: [16, 0], season: "semester", category: "academic", location: L.snell,
        name: (v) => `Co-op Prep Workshop: ${v}`,
        variants: ["Résumés that get read", "Acing the interview", "Finding your first co-op", "Your LinkedIn profile", "Negotiating an offer"],
        description: "A hands-on workshop run by student co-op ambassadors. Bring your laptop and a draft if you have one.",
    },
    {
        monthly: [2, FRI], time: [19, 0], season: "year", category: "cultural", location: L.wvh,
        name: "Board Game Night",
        description: "Over 80 games from the Tabletop Club's shelf, from five-minute party games to three-hour strategy epics. Drop in any time.",
    },
    {
        monthly: [1, SUN], time: [13, 0], season: "semester", category: "sports", location: "Meet at Curry Student Center",
        name: "Climbing Club Bouldering Trip",
        description: "A group trip to a local bouldering gym. Shoes and day passes are discounted for club members, and first-timers get a quick safety intro.",
    },
];

// Annual events. `on` is [nth, weekday] (nth = -1 for last) or { day }.
const annual = [
    // January
    { month: 1, on: [3, MON], time: [10, 0], category: "cultural", location: L.curry, name: "MLK Day of Service", description: "Join student volunteers for a morning of service projects across Roxbury and the Fenway, followed by lunch and reflection. Sign up for a project on arrival." },
    { month: 1, on: [3, WED], time: [12, 0], category: "cultural", location: L.ballroom, name: "Spring Involvement Fair", description: "More than 150 clubs set up tables in the Curry Ballroom. Find a new club for the semester, pick up free stickers, and sign up for mailing lists." },
    // February
    { month: 2, on: [1, MON], time: [19, 30], category: "sports", location: L.curry, name: "Beanpot Watch Party: Opening Round", description: "Watch the Huskies take on their Boston rivals in the first round of the Beanpot on the big screen. Wear red." },
    { month: 2, on: [2, MON], time: [19, 30], category: "sports", location: L.curry, name: "Beanpot Watch Party: Final Night", description: "The Beanpot final and consolation games, live on the big screen. Free food while it lasts." },
    { month: 2, on: [2, TUE], time: [12, 0], category: "academic", location: L.cabot, name: "Spring Career & Co-op Fair", description: "Meet recruiters from more than 100 employers hiring for co-op and full-time roles. Bring copies of your résumé. Business casual recommended." },
    { month: 2, on: [2, SAT], time: [18, 0], category: "cultural", location: L.blackman, name: "Lunar New Year Showcase", description: "Lion dance, music, and performances from cultural clubs across campus to welcome the new year, followed by dumplings in the lobby." },
    { month: 2, on: [2, THU], time: [19, 0], category: "cultural", location: L.afterhours, name: "Valentine's Speed Friending", description: "Not a dating event. Five-minute conversations with new people, a few prompts to break the ice, and chocolate." },
    { month: 2, on: [2, SUN], time: [18, 0], category: "sports", location: L.curry, name: "Big Game Watch Party", description: "The championship game on the big screen, with wings, snacks and a halftime trivia round." },
    { month: 2, on: [3, THU], time: [18, 0], category: "cultural", location: L.raytheon, name: "Black History Month Keynote", description: "An evening keynote and conversation hosted by the Black Student Association, followed by a reception." },
    // March
    { month: 3, on: [1, WED], time: [17, 30], category: "academic", location: L.raytheon, name: "Women's History Month Panel", description: "Faculty, alumni and student leaders talk about building a career in fields where women are still underrepresented." },
    { month: 3, on: [3, THU], time: [19, 0], category: "sports", location: L.curry, name: "March Madness Bracket Night", description: "Fill out your bracket with the Sports Analytics Club, who'll explain how they build their picks. Prizes for the best bracket at the end of the tournament." },
    { month: 3, on: [3, FRI], time: [18, 30], category: "cultural", location: L.ballroom, name: "Nowruz Celebration", description: "Celebrate the Persian New Year with a traditional haft-sin table, music, dancing and dinner, hosted by the Persian Student Association." },
    { month: 3, on: [3, SAT], time: [13, 0], category: "cultural", location: L.quad, name: "Holi on the Quad", description: "Celebrate the festival of colors with music and colored powder. Wear clothes you don't mind getting messy. Free white T-shirts while supplies last." },
    { month: 3, on: [4, THU], time: [18, 30], category: "academic", location: L.blackman, name: "Ideas Night: Student Talks", description: "Eight students, eight short talks about something they can't stop thinking about, from fungus networks to subway maps." },
    // April
    { month: 4, on: [2, TUE], time: [11, 0], category: "academic", location: L.ballroom, name: "Undergraduate Research Expo", description: "Hundreds of students present research posters and demos from every college. Vote for the people's choice award." },
    { month: 4, on: [2, FRI], time: [19, 0], category: "sports", location: L.marino, name: "Intramural Championship Night", description: "Finals for spring intramural basketball, volleyball and futsal. Come cheer for your friends." },
    { month: 4, on: [3, MON], time: [10, 0], category: "sports", location: "Meet at Curry Student Center", name: "Marathon Monday Cheer Squad", description: "Walk over to the Boston Marathon course together and cheer on the runners, including several Northeastern students. Signs and cowbells provided." },
    { month: 4, on: [3, FRI], time: [18, 0], category: "cultural", location: L.centennial, name: "Springfest Concert", description: "The end-of-year outdoor concert with student bands and a headliner, plus food trucks on Centennial Common. Free with a Husky Card." },
    { month: 4, on: { day: 22 }, time: [10, 0], category: "cultural", location: L.centennial, name: "Earth Day Campus Cleanup", description: "Help the Sustainability Club clean up campus and the Fenway Victory Gardens. Gloves, bags and breakfast provided." },
    { month: 4, on: [-1, MON], time: [22, 0], category: "academic", location: L.snell, name: "Finals Study Break: Late-Night Pancakes", description: "Free pancakes, coffee and therapy dogs in Snell Library during finals. Take a break; your notes will still be there." },
    // May
    { month: 5, on: [1, THU], time: [17, 0], category: "cultural", location: L.centennial, name: "Senior Send-off", description: "A last get-together for graduating seniors before Commencement, with a photo booth, music and a toast." },
    { month: 5, on: [3, FRI], time: [17, 0], category: "cultural", location: L.quad, name: "Summer Kickoff Cookout", description: "Burgers, veggie options and lawn games to start the summer term. Great for co-op students new to Boston." },
    // June
    { month: 6, on: [2, WED], time: [16, 0], category: "academic", location: L.isec, name: "Co-op Showcase", description: "Students share what they built and learned on co-op, from hospital labs to start-ups. Talk to presenters about finding a similar role." },
    { month: 6, on: { day: 19 }, time: [17, 0], category: "cultural", location: L.quad, name: "Juneteenth Celebration", description: "Music, food and a community reading to mark Juneteenth, hosted by the Black Student Association." },
    { month: 6, on: [3, SAT], time: [8, 0], category: "sports", location: "Charles River Esplanade", name: "Summer 5K Fun Run", description: "A flat, friendly 5K along the river. Run, jog or walk. Every finisher gets a T-shirt." },
    // July
    { month: 7, on: { day: 4 }, time: [19, 30], category: "cultural", location: "Meet at Centennial Common", name: "Fourth of July Fireworks Meetup", description: "Walk to the Esplanade together to find a spot for the fireworks. Bring a blanket; we'll bring snacks." },
    { month: 7, on: [2, SAT], time: [10, 0], category: "academic", location: L.exp, name: "Summer Hack Day", description: "A one-day hackathon for summer and co-op students. Form a team, build something small, demo it by 6pm. Meals included." },
    { month: 7, on: [3, SAT], time: [14, 0], category: "sports", location: "Meet at Curry Student Center", name: "Kayaking on the Charles", description: "An afternoon paddle on the Charles River with the Outdoor Club. Kayaks and life jackets provided; no experience needed." },
    // August
    { month: 8, on: [2, WED], time: [19, 0], category: "cultural", location: L.wvh, name: "Summer Game Night", description: "Board games, card games and a Mario Kart tournament to close out the summer term." },
    // September
    { month: 9, on: [1, SUN], time: [16, 0], category: "cultural", location: L.centennial, name: "Move-In Welcome Barbecue", description: "Welcome (back) to campus! Free food, music and a chance to meet your neighbors after move-in." },
    { month: 9, on: [2, MON], time: [18, 0], category: "sports", location: L.cabot, name: "Club Sports Tryouts Kickoff", description: "Meet captains from more than 40 club sports teams, learn about tryout dates and find a team that fits your schedule." },
    { month: 9, on: [2, WED], time: [12, 0], category: "cultural", location: L.centennial, name: "Fall Club Fair", description: "The biggest club fair of the year. Every student organization in one place, from a cappella to rocketry. Start here if you're new." },
    { month: 9, on: [3, FRI], time: [18, 0], category: "cultural", location: L.ballroom, name: "Hispanic Heritage Month Fiesta", description: "Kick off Hispanic Heritage Month with salsa lessons, a live band and food from across Latin America." },
    { month: 9, on: [-1, TUE], time: [12, 0], category: "academic", location: L.cabot, name: "Fall Career & Co-op Fair", description: "The largest career fair of the year, with employers hiring for spring co-op and full-time roles. Bring your résumé and your best handshake." },
    // October
    { month: 10, on: [2, MON], time: [17, 0], category: "academic", location: L.raytheon, name: "Indigenous Peoples' Day Teach-in", description: "Talks from Indigenous scholars and community members about the history of the land Northeastern stands on, followed by discussion." },
    { month: 10, on: [3, FRI], time: [19, 0], category: "sports", location: L.matthews, name: "Homecoming Hockey Night", description: "The Homecoming game at Matthews Arena. Student section opens at 6:15. Wear red and get there early." },
    { month: 10, on: [3, SAT], time: [9, 0], category: "sports", location: "Weeks Footbridge, Charles River", name: "Head of the Charles Cheer Squad", description: "Cheer on Northeastern's rowing teams at the Head of the Charles Regatta. We'll meet at the bridge with signs and hot cider." },
    { month: 10, on: [-1, FRI], time: [19, 0], category: "cultural", location: L.wvh, name: "Haunted West Village", description: "A student-built haunted house, costume contest and a horror-movie marathon. Scare level adjustable at the door." },
    // November
    { month: 11, on: [1, FRI], time: [9, 0], category: "academic", location: L.shillman, name: "Model UN Conference", description: "A full day of committee sessions debating real-world crises. Delegates should register in advance; observers are welcome." },
    { month: 11, on: [1, SAT], time: [18, 0], category: "cultural", location: L.ballroom, name: "Diwali Night", description: "Celebrate the festival of lights with performances from dance teams and a cappella groups, followed by dinner. Traditional dress encouraged." },
    { month: 11, on: [2, SAT], time: [10, 0], category: "academic", location: L.isec, name: "Husky Hackathon", description: "24 hours, teams of up to four, and prizes for the best projects. Meals, snacks and mentors provided. Beginners are encouraged to apply; there's a dedicated first-timer track." },
    { month: 11, on: [2, SUN], time: [13, 0], category: "sports", location: L.carter, name: "Intramural Soccer Finals", description: "The fall intramural soccer championship games. Bring a blanket and cheer from the sidelines." },
    { month: 11, on: [4, THU], offset: -1, time: [18, 0], category: "cultural", location: L.curry, name: "Friendsgiving Potluck", description: "For everyone staying on campus over Thanksgiving. Bring a dish from home if you can; the turkey's on us." },
    // December
    { month: 12, on: [1, THU], time: [19, 0], category: "sports", location: L.matthews, name: "Club Hockey Rivalry Game", description: "Northeastern's club hockey team takes on a Boston rival. Free entry with a Husky Card." },
    { month: 12, on: [1, FRI], time: [18, 0], category: "cultural", location: "Meet at Krentzman Quad", name: "Holiday Lights Walk", description: "A group walk to see the lights on Commonwealth Avenue and the Common, ending with hot chocolate." },
    { month: 12, on: [1, SAT], time: [19, 0], category: "cultural", location: L.ballroom, name: "Winter Formal", description: "Dress up, dance and take photos before finals. Tickets include dinner and a photo booth." },
    { month: 12, on: [2, MON], time: [22, 0], category: "academic", location: L.snell, name: "Finals Study Break: Late-Night Pancakes", description: "Free pancakes, coffee and therapy dogs in Snell Library during finals. Take a break; your notes will still be there." },
];

// ---------------------------------------------------------------- generation

const pick = (list, index) => list[((index % list.length) + list.length) % list.length];

const seriesMatches = (s, day) => {
    if (!seasons[s.season](day) || inBreak(day)) return false;
    if (s.every) return weekday(day) === s.weekday && Math.floor(dayNumber(day) / 7) % s.every === 0;
    const [nth, wd] = s.monthly;
    return weekday(day) === wd && (nth === -1 ? isLastOfMonth(day) : nthOfMonth(day) === nth);
};

export const generateDemoEvents = (from, to) => {
    const events = [];
    const add = (spec, day, name) =>
        events.push({ name, description: spec.description, location: spec.location, category: spec.category, date: bostonTime(day, spec.time) });

    const toDay = (date) => ({ y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() });
    const first = dayNumber(toDay(from));
    const last = dayNumber(toDay(to));

    for (let n = first; n <= last; n++) {
        const day = fromDayNumber(n);
        for (const s of series) {
            if (!seriesMatches(s, day)) continue;
            // Rotate variants by week or month so each occurrence is stable between runs
            const turn = s.every ? Math.floor(n / 7 / s.every) : day.y * 12 + day.m;
            add(s, day, typeof s.name === "function" ? s.name(pick(s.variants, turn)) : s.name);
        }
    }

    for (let y = toDay(from).y; y <= toDay(to).y; y++) {
        for (const a of annual) {
            const base = Array.isArray(a.on) ? nthWeekday(y, a.month, a.on[1], a.on[0]) : { y, m: a.month, d: a.on.day };
            const day = fromDayNumber(dayNumber(base) + (a.offset ?? 0));
            const n = dayNumber(day);
            if (n >= first && n <= last) add(a, day, a.name);
        }
    }

    return events.sort((a, b) => a.date - b.date);
};

// ---------------------------------------------------------------- syncing with the database

export const ensureDemoUsers = async () => {
    const users = {};
    for (const u of demoUsers) {
        let user = await User.findOne({ email: u.email });
        if (!user) {
            user = new User({ ...u, passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10), status: "active" });
        } else {
            // Keep demo accounts usable even if someone changed them while testing
            if (!(await bcrypt.compare(DEMO_PASSWORD, user.passwordHash))) user.passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
            Object.assign(user, { name: u.name, role: u.role, status: "active" });
        }
        await user.save();
        users[u.role] = user;
    }
    return users;
};

// Any change to a catalogue entry (name, time, place, category, text) replaces the stored event.
const key = (e) => [e.name, new Date(e.date).toISOString(), e.location, e.category, e.description].join("|");

export const syncDemoEvents = async (owner, now = new Date()) => {
    const wanted = generateDemoEvents(new Date(now - DAYS_BACK * DAY_MS), new Date(+now + DAYS_AHEAD * DAY_MS));
    const existing = await Event.find({ isDemo: true }).select("name date location category description");

    const wantedKeys = new Set(wanted.map(key));
    const haveKeys = new Set(existing.map(key));
    const stale = existing.filter((e) => !wantedKeys.has(key(e))).map((e) => e._id);
    const missing = wanted.filter((e) => !haveKeys.has(key(e)));

    if (stale.length) await Event.deleteMany({ _id: { $in: stale } });
    if (missing.length) await Event.insertMany(missing.map((e) => ({ ...e, createdBy: owner._id, isDemo: true })));
    return { total: wanted.length, added: missing.length, removed: stale.length };
};

// A few "new event" notifications so the bell isn't empty on a fresh database
const ensureStarterNotifications = async (now = new Date()) => {
    if (await Notification.exists({})) return 0;
    const next = await Event.find({ isDemo: true, date: { $gte: now } }).sort({ date: 1 }).limit(3);
    await Notification.insertMany(
        next.map((e, i) => ({
            recipientType: "User",
            message: `New event is available to register: ${e.name}`,
            timestamp: new Date(+now - (i + 1) * 3 * 3_600_000),
        }))
    );
    return next.length;
};

export const seedDemoData = async () => {
    const users = await ensureDemoUsers();
    const events = await syncDemoEvents(users.clubAdmin);
    const notifications = await ensureStarterNotifications();
    return { events, notifications };
};
