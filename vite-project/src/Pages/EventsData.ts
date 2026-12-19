// Shared 2027 events data (Ellevation Hub + Ms. Ellevation + joint).
// Content updated from client doc: "Ellevation 2027 Events – Website Content".
// Dates are PROPOSED, not confirmed bookings.
// Do not add ticketUrl until an approved booking link is supplied.

export const EVENT_CATEGORIES = [
  "All Events",
  "Community",
  "Children & Youth",
  "Business & Networking",
  "Workshops & Leadership",
  "Corporate & Professional",
] as const;
export type EventCategory = typeof EVENT_CATEGORIES[number];
import VILLAGE_EXCHANGE_IMG from "../assets/EventImg/Ellevation Networking Event 1365 × 540.png";
import LITTLE_HEARTS_IMG from "../assets/EventImg/Young Ellevation Celebration Ellevation 1365 × 540.png";
import I_AM_WOW_IMG from "../assets/_74A8820.jpg";
import NETWORKING_CARD_IMG from "../assets/EventImg/Ellevation Networking Event.png";
import YOUNG_ELLEVATION_CARD_IMG from "../assets/EventImg/Young Ellevation Celebration.png";
import I_AM_WOW_CARD_IMG from "../assets/_74A8820.jpg";


export type TicketOption = {
  id: string;
  label: string;
  earlyUrl?: string;     // Early Bird Stripe link (optional)
  earlyPrice?: string;
  standardUrl: string;   // standard Stripe link
  standardPrice: string;
};

export type EventItem = {
  id: string;         // unique per event/session (Village Exchange runs twice)
  date: string;       // proposed date, not a confirmed booking
  brand: string;
  category: Exclude<EventCategory, "All Events">; // one category per event
  title: string;
  desc: string;       // "Event Card Description" (listing page)

  // ── Detail-page fields ──
  time?: string;
  venue?: string;
  address?: string;
  priceFrom?: string;
image?: string;         // banner image (listing + detail page)
cardImage?: string; 
  imageAlt?: string;      // alt text for image
  ticketUrl?: string;     // external ticket link (add ONLY when approved + active)
   ticketOptions?: TicketOption[]; // dropdown tickets (Stripe links per group)
  earlyBirdEnds?: string;         // ISO date, Early Bird switches to standard after this
  earlyBirdNote?: string; 
  pickerLabel?: string;       // label above the dropdown
  pickerPlaceholder?: string;
  overview?: string[];    // "Event Overview" paragraphs
  whoFor?: string[];      // "Who the Event Is For"
  benefits?: string[];    // "Benefits of Attending"  (NEW field)
  highlights?: string[];  // "What to Expect"
  notes?: string[];       // extra important notes (NEW field)
};

export const EVENT_CTA = "Register your interest now";

export const EVENTS: EventItem[] = [
  /* 01 */
  {
id: "ellevation-networking-event",
    date: "Fri 15 Jan 2027",
    brand: "Ellevation Hub & Ms. Ellevation",
    category: "Business & Networking",
    title: "Ellevation Networking Event",
      image: VILLAGE_EXCHANGE_IMG,
      cardImage: NETWORKING_CARD_IMG,

    desc: "New Year. New Connections. Endless Possibilities. Your next business opportunity, collaboration or meaningful connection could begin with one conversation. Expand your network, exchange ideas and discover new opportunities at Ellevation Networking Event.",
    time: "3:30 PM",
    venue: "Hillview Intercultural Community Centre",
    address: "Bentley",
priceFrom: "From $35.10 per person",
pickerLabel: "Choose your ticket",
pickerPlaceholder: "Select a ticket type",
ticketOptions: [
  {
    id: "early",
    label: "Early Bird ticket (first 10 only, 1 ticket)",
    standardUrl: "https://buy.stripe.com/dRmfZi5HIew68jA2P38Zq0x",
    standardPrice: "$35.10",
  },
  {
    id: "standard",
    label: "Standard ticket (choose quantity on next page)",
    standardUrl: "https://buy.stripe.com/00w28sdaa9bM8jAcpD8Zq0w",
    standardPrice: "$39 each",
  },
],
    overview: [
      "Start 2027 surrounded by people who are ready to connect, collaborate and create opportunities. The Ellevation Networking Event brings together business owners, entrepreneurs, professionals, community leaders and individuals from diverse backgrounds in a relaxed and welcoming environment. More than a traditional networking event, it is a space to exchange ideas, discover what others offer, build meaningful relationships and explore opportunities to work together.",
    ],
    whoFor: [
      "Business owners and entrepreneurs",
      "Professionals and aspiring entrepreneurs",
      "Community leaders and changemakers",
      "Service providers and organisations",
      "Individuals looking to expand their personal or professional networks",
    ],
    benefits: [
      "Expand your personal and professional network",
      "Increase your business and professional visibility",
      "Discover potential collaborations and partnerships",
      "Exchange knowledge, ideas and experiences",
      "Connect with people outside your usual networks",
      "Discover upcoming Ellevation initiatives and opportunities",
    ],
    highlights: [
      "Business and community networking",
      "Engaging conversations and introductions",
      "Opportunities to share what you do",
      "Collaboration and idea sharing",
      "Light refreshments, including finger food and beverages",
      "A welcoming and inclusive social atmosphere",
    ],
  },

  /* 02 */
  {
    // TODO: confirm booking details (source also lists a duplicate backup date)
id: "young-ellevation-celebration-2027",
    date: "Sat 30 Jan 2027",
    brand: "Ellevation Hub",
    category: "Children & Youth",
    title: "Young Ellevation Celebration 2027",
     image: LITTLE_HEARTS_IMG, 
     cardImage: YOUNG_ELLEVATION_CARD_IMG,

    desc: "Young Ellevation. Big Personalities. Endless Potential. Get dressed up, meet new friends, enjoy exciting activities, entertainment, prizes and giveaways at a special celebration where every child is encouraged to know their worth. One Event. Two Experiences. Something special for children and parents.",
    time: "12:00 PM",
    venue: "Indian Community Centre (ICC)",
    address: "Willetton",
    priceFrom: "Tickets from $10",
    earlyBirdEnds: "2027-01-01T00:00:00+08:00", // Early Bird ends 31 Dec 2026 (Perth time)
    earlyBirdNote: "Early Bird prices until 31 Dec 2026",
    ticketOptions: [
           {
        id: "a1", label: "1 Adult",
        standardUrl: "https://buy.stripe.com/4gMeVe2vwbjU43k9dr8Zq0v", standardPrice: "$10",
      },
      {
        id: "c1", label: "1 Child",
        earlyUrl: "https://buy.stripe.com/8x200keee4Vw43kdtH8Zq0l", earlyPrice: "$20",
        standardUrl: "https://buy.stripe.com/6oU8wQ2vwds27fw75j8Zq0u", standardPrice: "$25",
      },
    {
        id: "vip", label: "1 VIP Child",
        standardUrl: "https://buy.stripe.com/00w3cweeegEe1Vcahv8Zq0m", standardPrice: "$40",
      },
      {
        id: "a1c1", label: "1 Adult + 1 Child",
        // TODO: add earlyUrl + earlyPrice "$30" when the Early Bird link exists
        standardUrl: "https://buy.stripe.com/dRm7sM5HIfAa0R83T78Zq0h", standardPrice: "$35",
      },
      {
        id: "a1c2", label: "1 Adult + 2 Children",
        earlyUrl: "https://buy.stripe.com/cNiaEY7PQ3RsbvMgFT8Zq0o", earlyPrice: "$45",
        standardUrl: "https://buy.stripe.com/7sYbJ2daa5ZA0R8blz8Zq0j", standardPrice: "$50",
      },
      {
        id: "a1c3", label: "1 Adult + 3 Children",
        // TODO: add earlyUrl + earlyPrice "$60" when the Early Bird link exists
        standardUrl: "https://buy.stripe.com/cNi14ogmm5ZA43kcpD8Zq0g", standardPrice: "$65",
      },
      {
        id: "a2c2", label: "2 Adults + 2 Children",
        earlyUrl: "https://buy.stripe.com/8x214o2vw3RsdDUfBP8Zq0p", earlyPrice: "$60",
        standardUrl: "https://buy.stripe.com/bJe7sM2vw5ZA2Zg0GV8Zq0i", standardPrice: "$65",
      },
      {
        id: "a2c3", label: "2 Adults + 3 Children",
        // TODO: add earlyUrl + earlyPrice "$75" when the Early Bird link exists
        standardUrl: "https://buy.stripe.com/bJe14o0no2No57odtH8Zq0f", standardPrice: "$80",
      },
    ],    // ticketUrl: "",
    overview: [
      "Young Ellevation Celebration is a fun and meaningful experience celebrating children, their individuality and their potential. Through our 2027 theme, Know Your Worth, we want children to recognise that they are valuable, capable and have something unique to offer. It is an opportunity for children to dress up, express themselves, make new friends and create wonderful memories in a positive and welcoming environment.",
      "While the children enjoy their celebration, parents and carers can relax, connect and socialise in our dedicated Parents’ Social Lounge.",
    ],
    whoFor: [
      "Children aged 7–15 years",
      "Parents, guardians and carers",
      "Families looking for meaningful social experiences",
      "Children from all cultural backgrounds and communities",
    ],
    benefits: [
      "For children: build confidence and self-worth, develop friendships, express individuality and creativity, experience belonging and create positive memories",
      "For parents and carers: meet other families, share parenting experiences, expand networks and discover upcoming opportunities for children and families",
    ],
    highlights: [
      "Fancy dress-up and best dressed prizes",
      "Fun games and exciting activities",
      "Music and entertainment",
      "Prizes and giveaways",
      "Food and refreshments",
      "Opportunities to meet new friends",
      "A dedicated Parents’ Social Lounge",
    ],
    notes: ["Parents and carers must remain at the venue throughout the event."],
  },

  /* 03 */
  {
    // TODO: confirm proposed 2027 theme "Recognise Her. Make Room."
id: "i-am-wow-2027",
    date: "Sat 27 Mar 2027",
    brand: "Ms. Ellevation",
    category: "Workshops & Leadership",
    title: "I AM WOW 2027",
     image: I_AM_WOW_IMG,   
     cardImage: I_AM_WOW_CARD_IMG,
    desc: "Recognise Her. Make Room. An inspiring celebration of women, their journeys, their value and their potential. Connect with incredible women, celebrate who you are and discover opportunities to move forward with confidence.",
    overview: [
      "Every woman deserves to be recognised, valued and given room to grow, contribute and lead. I AM WOW is Ms Ellevation’s signature women’s experience, bringing women from different backgrounds, generations and walks of life together to celebrate their journeys, recognise their strengths and explore new possibilities.",
      "Our proposed 2027 theme, Recognise Her. Make Room., encourages women to recognise their own value while creating space and opportunities for others. This is an experience centred on connection, celebration, personal growth and collective impact.",
    ],
    whoFor: [
      "Women from all walks of life",
      "Women in business and aspiring entrepreneurs",
      "Working professionals and emerging leaders",
      "Women navigating personal or professional transitions",
      "Women seeking inspiration, friendship and meaningful connections",
    ],
    benefits: [
      "Recognise your strengths and personal value",
      "Build confidence and meaningful relationships",
      "Learn from the experiences of other women",
      "Discover personal and professional opportunities",
      "Expand your support network",
      "Celebrate your achievements and aspirations",
    ],
    highlights: [
      "Inspiring women’s stories and conversations",
      "Interactive and meaningful activities",
      "Opportunities to connect with other women",
      "Recognition and celebration",
      "Entertainment and social experiences",
      "An uplifting and welcoming atmosphere",
    ],
  },

  /* 04 */
  // {
  //   id: "men-who-build-2027-04-17",
  //   date: "Sat 17 Apr 2027",
  //   brand: "Ellevation Hub",
  //   category: "Workshops & Leadership",
  //   title: "MEN WHO BUILD: Building Wealth & Securing the Future",
  //   desc: "Building Strong Men. Creating Wealth. Securing Futures. Explore practical ways to build financial confidence, create wealth and establish stronger foundations for yourself, your family and future generations.",
  //   overview: [
  //     "Building wealth is about more than earning money. It is about making informed decisions, creating stability and preparing for the future. MEN WHO BUILD brings men together to explore financial growth, personal responsibility, wealth creation and long-term security. Through practical insights and meaningful conversations, participants are encouraged to think intentionally about their financial decisions, aspirations and the legacy they want to create.",
  //   ],
  //   whoFor: [
  //     "Men at different stages of life",
  //     "Fathers and aspiring fathers",
  //     "Business owners and entrepreneurs",
  //     "Working professionals",
  //     "Young adult men preparing for their future",
  //     "Men looking to improve their financial knowledge",
  //   ],
  //   benefits: [
  //     "Strengthen financial awareness and confidence",
  //     "Explore different approaches to wealth creation",
  //     "Develop a more intentional approach to financial planning",
  //     "Understand long-term financial security",
  //     "Connect with like-minded men",
  //     "Gain insights to support your family and future generations",
  //   ],
  //   highlights: [
  //     "Conversations about money, wealth and financial responsibility",
  //     "Practical financial education",
  //     "Discussions about family, leadership and legacy",
  //     "Shared experiences and perspectives",
  //     "Networking and meaningful connections",
  //     "Opportunities to ask questions and explore new ideas",
  //   ],
  // },

  // /* 05 */
  // {
  //   // TODO: confirm date (doc says Fri 14 May "subject to confirmation")
  //   id: "her-presence-2027-05-14",
  //   date: "Fri 14 May 2027",
  //   brand: "Ms. Ellevation",
  //   category: "Workshops & Leadership",
  //   title: "Her Presence",
  //   desc: "Own Your Presence. Express Your Value. Make Your Voice Count. Discover how to communicate with confidence, present yourself with intention and strengthen the way you show up in your personal, professional and business life.",
  //   overview: [
  //     "Your presence is more than your appearance. It is how you communicate, carry yourself, express your values and influence the spaces you enter. Her Presence is designed to help women develop confidence, strengthen their character and communicate their value more effectively. The experience encourages women to become more intentional about how they present themselves, navigate opportunities and make decisions that support their personal, professional and financial growth.",
  //   ],
  //   whoFor: [
  //     "Women seeking greater personal confidence",
  //     "Working professionals",
  //     "Business owners and aspiring entrepreneurs",
  //     "Women returning to the workforce",
  //     "Women preparing for leadership opportunities",
  //     "Women looking to strengthen communication and presentation skills",
  //   ],
  //   benefits: [
  //     "Strengthen personal and professional presence",
  //     "Communicate with confidence and clarity",
  //     "Develop a stronger understanding of your value",
  //     "Improve how you present yourself",
  //     "Build financial confidence and self-awareness",
  //     "Connect with women on similar journeys",
  //   ],
  //   highlights: [
  //     "Practical personal development activities",
  //     "Communication and presentation exercises",
  //     "Conversations about character and confidence",
  //     "Discussions about personal value and financial confidence",
  //     "Reflection and shared learning",
  //     "Meaningful connections with other women",
  //   ],
  // },

  // /* 06 */
  // {
  //   id: "confidence-to-brand-2027-05-28",
  //   date: "Fri 28 – Sat 29 May 2027",
  //   brand: "Ellevation Hub",
  //   category: "Corporate & Professional",
  //   title: "Confidence to Brand",
  //   desc: "Before people believe in your brand, you need to understand the value behind it. Discover your strengths, build confidence and learn how to communicate who you are, what you offer and why it matters.",
  //   overview: [
  //     "A strong personal brand begins with understanding who you are and the value you bring. Confidence to Brand is a small-group experience designed to help individuals explore their identity, strengths, professional presence and personal branding. Whether you are building a business, developing your career or preparing for new opportunities, this experience will help you become more intentional about how you communicate and present yourself.",
  //   ],
  //   whoFor: [
  //     "Entrepreneurs and aspiring business owners",
  //     "Professionals developing their careers",
  //     "Individuals exploring personal branding",
  //     "Service providers and consultants",
  //     "Emerging leaders",
  //     "Individuals who struggle to communicate their value",
  //   ],
  //   benefits: [
  //     "Identify your strengths and unique value",
  //     "Build confidence in presenting yourself",
  //     "Develop clarity around your personal brand",
  //     "Communicate what you offer more effectively",
  //     "Strengthen your professional identity",
  //     "Identify opportunities for greater visibility",
  //   ],
  //   highlights: [
  //     "Small-group learning and discussions",
  //     "Personal branding and identity exercises",
  //     "Guided self-reflection",
  //     "Practical communication activities",
  //     "Opportunities to share ideas and receive feedback",
  //     "A supportive learning environment",
  //   ],
  // },

  // /* 07 */
  // {
  //   id: "village-exchange-2027-06-18",
  //   date: "Fri 18 Jun 2027",
  //   brand: "Ellevation Hub",
  //   category: "Business & Networking",
  //   title: "Ellevation Connect: The Village Exchange",
  //   desc: "Good connections create great opportunities. Reconnect, meet new people, exchange ideas and discover opportunities to collaborate. Expand your village and build relationships that go beyond a single conversation.",
  //   overview: [
  //     "The Village Exchange returns to bring together businesses, professionals, entrepreneurs and community members for another meaningful networking experience. Whether you attended our January gathering or are joining us for the first time, this is an opportunity to strengthen existing relationships, make new connections and explore possibilities for collaboration. We believe that when people share knowledge, resources and opportunities, stronger businesses and communities can be built.",
  //   ],
  //   whoFor: [
  //     "Business owners and entrepreneurs",
  //     "Professionals and service providers",
  //     "Community organisations and leaders",
  //     "Individuals exploring new opportunities",
  //     "Previous and new Village Exchange attendees",
  //     "Anyone interested in meaningful networking and collaboration",
  //   ],
  //   benefits: [
  //     "Strengthen existing business relationships",
  //     "Expand your network across industries",
  //     "Discover potential partnerships",
  //     "Increase personal and business visibility",
  //     "Exchange knowledge and resources",
  //     "Explore opportunities within the Ellevation ecosystem",
  //   ],
  //   highlights: [
  //     "Business and community networking",
  //     "Introductions and meaningful conversations",
  //     "Opportunities to share ideas and services",
  //     "Collaboration and partnership discussions",
  //     "Connections with new and returning attendees",
  //     "A relaxed and inclusive networking environment",
  //   ],
  // },

  // /* 08 */
  // {
  //   id: "character-to-career-2027-07-24",
  //   date: "Sat 24 Jul 2027",
  //   brand: "Ellevation Hub | Ellevation Career Development Ecosystem",
  //   category: "Workshops & Leadership",
  //   title: "Access. Navigate. Lead. – Stage 1: Character to Career™",
  //   desc: "Your career journey begins with who you are, not just what is on your résumé. Build your confidence, strengthen your communication, discover your value and prepare to access meaningful employment, education, business and community opportunities.",
  //   overview: [
  //     "Character to Career™ is the first stage of the Ellevation Career Development Ecosystem. Traditional career development often begins with résumés, job applications and interview preparation. Character to Career takes a person-first approach, recognising that confidence, character, communication and professional presence are important foundations for long-term success. The program supports participants in understanding their strengths, developing essential personal and professional skills and preparing to access meaningful opportunities.",
  //   ],
  //   whoFor: [
  //     "Job seekers",
  //     "Young adults preparing to enter the workforce",
  //     "Individuals returning to employment",
  //     "Career changers",
  //     "Individuals from culturally and linguistically diverse backgrounds",
  //     "People seeking greater confidence and direction",
  //     "Individuals exploring employment, education or business opportunities",
  //   ],
  //   benefits: [
  //     "Develop personal and professional confidence",
  //     "Strengthen communication and interpersonal skills",
  //     "Understand your strengths and personal value",
  //     "Develop professional presence and leadership foundations",
  //     "Improve readiness for employment and other opportunities",
  //     "Build a stronger foundation for long-term career development",
  //   ],
  //   highlights: [
  //     "Practical personal and professional development activities",
  //     "Character and confidence-building exercises",
  //     "Communication and professional presence development",
  //     "Leadership and opportunity-readiness activities",
  //     "Employer engagement and feedback opportunities, subject to program arrangements",
  //     "Guided reflection and personal development",
  //   ],
  // },

  // /* 09 */
  // {
  //   id: "start-build-grow-2027-08-14",
  //   date: "Sat 14 Aug 2027",
  //   brand: "Ellevation Hub",
  //   category: "Business & Networking",
  //   title: "Start • Build • Grow",
  //   desc: "Have a business idea but don’t know where to start? Already in business and ready for your next step? Gain practical insights, build confidence and discover what it takes to start, build and grow a sustainable business.",
  //   overview: [
  //     "Every business journey begins somewhere, but knowing how to move from an idea to action can be challenging. Start • Build • Grow is designed to support aspiring entrepreneurs and existing business owners in understanding the foundations of business development. The experience explores the different stages of entrepreneurship, from developing an idea and understanding your market to strengthening your business foundations and identifying opportunities for sustainable growth.",
  //   ],
  //   whoFor: [
  //     "Aspiring entrepreneurs",
  //     "Individuals with business ideas",
  //     "Start-up founders",
  //     "Small business owners",
  //     "Side-business owners",
  //     "Individuals considering self-employment",
  //     "Entrepreneurs looking to strengthen or grow their businesses",
  //   ],
  //   benefits: [
  //     "Gain clarity around business ideas",
  //     "Understand essential business foundations",
  //     "Identify common business challenges",
  //     "Explore practical approaches to growth",
  //     "Connect with entrepreneurs and professionals",
  //     "Discover resources and potential support opportunities",
  //   ],
  //   highlights: [
  //     "Practical business development conversations",
  //     "Business idea and planning activities",
  //     "Insights into starting and managing a business",
  //     "Discussions about customers, value and growth",
  //     "Shared entrepreneurial experiences",
  //     "Networking and collaboration opportunities",
  //   ],
  // },

  // /* 10 */
  // {
  //   id: "confidence-to-brand-visibility-2027-09-10",
  //   date: "Fri 10 – Sat 11 Sep 2027",
  //   brand: "Ellevation Hub",
  //   category: "Corporate & Professional",
  //   title: "Confidence to Brand: Visibility",
  //   desc: "Being good at what you do is important. Being seen, understood and remembered also matters. Strengthen your personal brand, communicate your value and build the confidence to become more visible in the spaces that matter.",
  //   overview: [
  //     "Confidence to Brand: Visibility builds on the foundations of identity, confidence and personal branding by focusing on how individuals position and present themselves to the wider world. This two-day experience encourages participants to move beyond knowing their value to communicating it with intention and confidence. It is designed to support individuals who want to become more visible, strengthen their professional reputation and position themselves for meaningful opportunities.",
  //   ],
  //   whoFor: [
  //     "Business owners and entrepreneurs",
  //     "Professionals and consultants",
  //     "Speakers and emerging leaders",
  //     "Creatives and service providers",
  //     "Individuals looking to increase professional visibility",
  //     "People who want to communicate their expertise more confidently",
  //   ],
  //   benefits: [
  //     "Strengthen your personal brand and positioning",
  //     "Communicate expertise and value with clarity",
  //     "Build confidence in promoting yourself and your work",
  //     "Identify opportunities to increase visibility",
  //     "Develop an intentional approach to professional networking",
  //     "Strengthen professional presence",
  //   ],
  //   highlights: [
  //     "Personal branding and visibility activities",
  //     "Practical presentation and communication exercises",
  //     "Discussions about positioning and professional reputation",
  //     "Opportunities to practise communicating your value",
  //     "Feedback and shared learning",
  //     "Connections with like-minded individuals",
  //   ],
  // },

  // /* 11 */
  // {
  //   id: "i-am-wow-her-voice-night-2027-10-16",
  //   date: "Sat 16 Oct 2027",
  //   brand: "Ms. Ellevation",
  //   category: "Community",
  //   title: "I AM WOW: Her Voice Night",
  //   desc: "Every woman has a story. Every voice deserves to be heard. Join us for an unforgettable evening of women’s stories, recognition, connection and celebration as we honour the journeys, achievements and voices of women.",
  //   overview: [
  //     "Her Voice Night is an evening dedicated to recognising the voices, experiences and achievements of women. As the annual I AM WOW finale, this experience creates space for women to share their stories, celebrate their growth and recognise the impact they have made in their families, workplaces, businesses and communities. It is a celebration of courage, individuality, resilience and the power of women supporting women.",
  //   ],
  //   whoFor: [
  //     "Women from all backgrounds and walks of life",
  //     "Women with stories and experiences to share",
  //     "Business owners, professionals and community leaders",
  //     "Women seeking inspiration and meaningful connections",
  //     "Women who want to celebrate and support other women",
  //   ],
  //   benefits: [
  //     "Feel recognised, valued and connected",
  //     "Learn from the experiences of other women",
  //     "Celebrate personal and collective achievements",
  //     "Build meaningful friendships and support networks",
  //     "Discover inspiration for your own journey",
  //     "Experience the power of shared stories and recognition",
  //   ],
  //   highlights: [
  //     "Inspiring women’s stories",
  //     "Meaningful conversations",
  //     "Recognition and celebration",
  //     "Opportunities for connection and reflection",
  //     "Social experiences and entertainment",
  //     "An uplifting evening celebrating women",
  //   ],
  // },

  // /* 12 */
  // {
  //   // TODO: confirm Family Legacy session arrangements (format / second session)
  //   id: "family-legacy-2027-11-06",
  //   date: "Sat 6 Nov 2027",
  //   brand: "Ellevation Hub",
  //   category: "Community",
  //   title: "Family Legacy",
  //   desc: "What will your family pass on to the next generation? Explore the stories, values, knowledge, culture and foundations that shape your family today and the legacy you want to leave for tomorrow.",
  //   overview: [
  //     "A family legacy is about more than what we leave behind financially. It is also about the values we teach, the stories we preserve, the knowledge we share and the opportunities we create for future generations. Family Legacy brings individuals and families together to explore how they can intentionally preserve their identity, strengthen family relationships and prepare future generations. The experience also encourages conversations about cultural heritage, family leadership, knowledge transfer and family business succession.",
  //   ],
  //   whoFor: [
  //     "Parents and grandparents",
  //     "Individuals planning for their family’s future",
  //     "Families from diverse cultural backgrounds",
  //     "Family business owners",
  //     "Individuals interested in preserving family history",
  //     "Families looking to strengthen intergenerational relationships",
  //   ],
  //   benefits: [
  //     "Gain clarity about the legacy you want to create",
  //     "Explore ways to preserve family stories and cultural identity",
  //     "Strengthen conversations between generations",
  //     "Understand the importance of passing on knowledge and values",
  //     "Explore family leadership and succession considerations",
  //     "Become more intentional about preparing future generations",
  //   ],
  //   highlights: [
  //     "Conversations about family identity and values",
  //     "Discussions about cultural heritage and storytelling",
  //     "Reflection on family traditions and aspirations",
  //     "Insights into family leadership and business succession",
  //     "Shared experiences across generations",
  //     "Practical ideas for building a meaningful family legacy",
  //   ],
  // },

  // /* 13 */
  // {
  //   id: "one-community-celebration-2027-11-20",
  //   date: "Sat 20 Nov 2027",
  //   brand: "Ellevation Hub & Ms. Ellevation",
  //   category: "Community",
  //   title: "One Community Celebration",
  //   desc: "Different Journeys. Shared Purpose. One Community. Come together to celebrate our people, cultures, connections, achievements and the incredible individuals and organisations making a difference across our communities.",
  //   overview: [
  //     "One Community Celebration brings together the people, businesses, families, volunteers, partners and organisations that make up the Ellevation ecosystem. It is an opportunity to celebrate our diversity, recognise community contributions, reflect on the year’s achievements and strengthen the relationships that connect us. Through celebration and meaningful connections, we recognise that everyone has something valuable to contribute and that stronger communities are built when people come together.",
  //   ],
  //   whoFor: [
  //     "Individuals and families",
  //     "Children and young people",
  //     "Business owners and entrepreneurs",
  //     "Community leaders and organisations",
  //     "Ellevation members and participants",
  //     "Volunteers, sponsors and partners",
  //     "People from all cultural backgrounds and communities",
  //   ],
  //   benefits: [
  //     "Experience community and belonging",
  //     "Celebrate diversity and shared achievements",
  //     "Build new friendships and community connections",
  //     "Recognise individuals making a positive difference",
  //     "Discover opportunities to become more involved",
  //     "Celebrate the impact of working together",
  //   ],
  //   highlights: [
  //     "Community celebrations",
  //     "Cultural diversity and shared experiences",
  //     "Recognition of volunteers, partners and community contributions",
  //     "Opportunities to connect and socialise",
  //     "Reflection on Ellevation’s journey and achievements",
  //     "Celebration of our shared community",
  //   ],
  // },
];