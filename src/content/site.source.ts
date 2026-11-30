import { publicSessionsForEvent } from "./event-sessions";
import {
    anActorsWorkWithAnObjectEvent,
} from "./events/an-actors-work-with-an-object";
import {
    withinOneRoomEvent,
} from "./events/within-one-room-stillness-in-motion";
import {
    maggiesCatsEvent,
} from "./events/maggies-cats-christmas-family-show";
import {
    randomDancePartyEvent,
} from "./events/random-dance-party";
import {
    lunchtimeConcertSeriesEvent,
} from "./events/lunchtime-concert-series";
import type {
    BookingEmbed,
    ClassStylePage,
    ClassStyleTile,
    CourseDetail,
    CtaButton,
    EventCard,
    FormField,
    HeroSlide,
    Link,
    NavItem,
    PageHeroContent,
    SectionedPageContent,
    SocialLink,
} from "./types";

/** Central content store — edit text, images, and lists here. Components read from this file only. */

export const siteSource = {
    meta: {
        siteName: "County Hall Dance Centre",
        shortName: "CHDC",
        defaultDescription:
            "Adult dance classes at London's County Hall: Contemporary, Chinese Dance, Tango, Yoga, Tai Chi and K-Pop, plus workshops, private lessons and venue hire.",
    },

    global: {
        logo: {
            src: "/logo.png",
            headerSrc: "/header-logo-clear.png",
            footerSrc: "/header-logo-clear.png",
            alt: "County Hall Dance & Performing Arts School",
            minHeight: 105,
            nameLine1: "County Hall",
            nameLine2: "Dance & Performing Arts School",
        },
        utilityBar: {
            phone: {
                label: "+44 7728 617531",
                href: "tel:+447728617531",
            },
            email: {
                label: "info@countyhalldancecentre.com",
                href: "mailto:info@countyhalldancecentre.com",
            },
            findUs: {
                label: "Find us",
                href: "https://share.google/7weL1s5w3ItPjJyAZ",
                external: true,
            },
            social: [
                {
                    platform: "instagram",
                    href: "https://www.instagram.com/countyhalldancecentre",
                    label: "Instagram: @countyhalldancecentre",
                },
                {
                    platform: "xiaohongshu",
                    href: "https://www.xiaohongshu.com/user/profile/66decbc5000000000d024c8b",
                    label: "Red Note (小红书)",
                },
                {
                    platform: "tiktok",
                    href: "https://www.tiktok.com/@county.hall.dance",
                    label: "TikTok",
                },
            ] satisfies SocialLink[],
        },
        navigation: {
            items: [
                { label: "Timetable", href: "/timetable" },
                {
                    label: "Classes",
                    href: "/classes",
                    parentLink: false,
                    children: [
                        {
                            label: "Class Descriptions & Instructors",
                            href: "/classes-info",
                        },
                        { label: "Private Lessons", href: "/private-lessons" },
                    ] satisfies Link[],
                },
                { label: "Membership", href: "/membership" },
                { label: "What's On", href: "/events" },
                {
                    label: "Venue Hire",
                    href: "/venue-hire",
                    parentLink: false,
                    children: [
                        { label: "Overview", href: "/venue-hire" },
                        {
                            label: "Make an Enquiry",
                            href: "/contact?subject=venue-hire",
                        },
                    ] satisfies Link[],
                },
                {
                    label: "About",
                    href: "/about",
                    parentLink: false,
                    children: [
                        { label: "About Us", href: "/about" },
                    ] satisfies Link[],
                },
                { label: "Contact", href: "/contact" },
            ] satisfies NavItem[],
            bookTrial: {
                label: "Book your class",
                href: "/timetable",
                variant: "primary",
            } satisfies CtaButton,
            search: {
                label: "Search",
                placeholder: "Search classes, courses, events…",
                action: "/search",
            },
        },
        footer: {
            intro: "A home for dance, movement and creativity at County Hall on the South Bank. Move. Create. Connect. Belong.",
            social: [
                {
                    platform: "instagram",
                    href: "https://www.instagram.com/countyhalldancecentre",
                    label: "Instagram: @countyhalldancecentre",
                },
                {
                    platform: "xiaohongshu",
                    href: "https://www.xiaohongshu.com/user/profile/66decbc5000000000d024c8b",
                    label: "Red Note (小红书)",
                },
                {
                    platform: "tiktok",
                    href: "https://www.tiktok.com/@county.hall.dance",
                    label: "TikTok",
                },
            ] satisfies SocialLink[],
            columns: {
                explore: {
                    title: "Explore",
                    links: [
                        { label: "Classes", href: "/timetable" },
                        { label: "Courses", href: "/courses" },
                        { label: "What's On", href: "/events" },
                    ] satisfies Link[],
                },
                school: {
                    title: "The School",
                    links: [
                        { label: "About Us", href: "/about" },
                        { label: "Private Events", href: "/private-events" },
                        { label: "Careers", href: "/careers" },
                    ] satisfies Link[],
                },
            },
            contact: {
                title: "Visit Us",
                address: [
                    "2nd Floor, County Hall,",
                    "Belvedere Road,",
                    "London SE1 7PB",
                ],
                phone: "+44 7728 617531",
                wechat: "WeChat: 18518614868",
                email: "info@countyhalldancecentre.com",
            },
            stayInTouch: {
                title: "Stay in touch",
            },
            newsletter: {
                title: "Subscribe to our newsletter",
                description:
                    "Get occasional updates on classes, workshops, performances and special offers.",
                placeholder: "Your email address",
                submitLabel: "Subscribe",
            },
            legal: [
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms & Conditions", href: "/terms" },
                { label: "Safeguarding", href: "/safeguarding" },
                { label: "Cookie Policy", href: "/cookies" },
            ] satisfies Link[],
            copyright:
                "© {year} County Hall Dance & Performing Arts School. All rights reserved.",
        },
    },

    home: {
        hero: {
            autoplayIntervalMs: 7000,
            previousLabel: "Previous",
            nextLabel: "Next",
            slides: [
                {
                    id: "hero-intro",
                    headline:
                        "Discover dance, movement and creative experiences at London's iconic County Hall.",
                    blurb: "Dance, movement and creative experiences at London's iconic County Hall on the South Bank: classes, workshops and events for adults of every background and level of experience.",
                    cta: {
                        label: "Explore Classes",
                        href: "/timetable",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-1-performance.jpg",
                        alt: "Outdoor performance on the South Bank with County Hall and Big Ben beyond the Thames",
                    },
                },
                {
                    id: "hero-classes",
                    headline: "Classes",
                    blurb: "Explore adult classes in Contemporary, Chinese Dance, Tango, Yoga and Tai Chi.",
                    cta: {
                        label: "View Classes",
                        href: "/timetable",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-2.jpg",
                        alt: "Couple performing Argentine tango on an outdoor dance floor",
                    },
                },
                {
                    id: "hero-events",
                    headline: "What's On",
                    blurb: "One-off workshops, guest artist intensives, and ticketed performances throughout the year.",
                    cta: {
                        label: "View what's on",
                        href: "/events",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-3.jpg",
                        alt: "Contemporary dancers in a bright venue with ballet barres",
                    },
                },
                {
                    id: "hero-private-lessons",
                    headline: "Private Lessons & Experiences",
                    blurb: "Tailored sessions for individuals, couples, wedding first dances and small groups.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-4.png",
                        alt: "Instructor guiding a student in a one-to-one dance session",
                    },
                },
                {
                    id: "hero-venue-hire",
                    headline: "Venue Hire",
                    blurb: "A South Bank space for dance, theatre and film rehearsals, castings, workshops and events.",
                    cta: {
                        label: "Venue Hire",
                        href: "/venue-hire",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-5-venue.jpg",
                        alt: "Sunlit wooden-floor venue with tall windows at County Hall",
                    },
                },
                {
                    id: "hero-membership",
                    headline: "Membership",
                    blurb: "A more flexible way to keep dancing, join events and belong to the community.",
                    cta: {
                        label: "Membership",
                        href: "/contact?subject=membership",
                        variant: "primary",
                    },
                    image: {
                        src: "/images/hero/slide-6.jpg",
                        alt: "Group dance class in a sunlit venue",
                    },
                },
            ] satisfies HeroSlide[],
        },

        quickActions: {
            overline: "Get started",
            linkSuffix: "Learn more →",
            items: [
                {
                    label: "Book a Class",
                    href: "/timetable",
                    description:
                        "See the weekly timetable and reserve your place.",
                },
                {
                    label: "Book an Event",
                    href: "/events",
                    description:
                        "Workshops, masterclasses, social nights and performances. See what's on and book your place.",
                },
                {
                    label: "Join Now",
                    href: "/membership",
                    description:
                        "Become a member and enjoy monthly, quarterly or annual plans with exclusive benefits.",
                },
            ] satisfies Array<{
                label: string;
                href: string;
                description: string;
                external?: boolean;
            }>,
        },

        events: {
            overline: "What's on",
            title: "What's On",
            subtitle:
                "One-off workshops, guest artist intensives, and ticketed performances throughout the year.",
            viewAll: { label: "View all", href: "/events" },
            /* Items come from pages.events.items (see site.ts). */
        },

        classStyles: {
            overline: "Our disciplines",
            title: "Class styles",
            items: [
                {
                    id: "style-contemporary",
                    name: "Contemporary",
                    slug: "contemporary",
                    href: "/classes/contemporary",
                    image: {
                        src: "/images/styles/contemporary.jpeg",
                        alt: "Contemporary dance class",
                    },
                },
                {
                    id: "style-chinese-dance",
                    name: "Chinese Dance",
                    slug: "chinese-dance",
                    href: "/classes/chinese-dance",
                    image: {
                        src: "/images/styles/chinese-dance.jpeg",
                        alt: "Chinese dance class",
                    },
                },
                {
                    id: "style-tango",
                    name: "Tango",
                    slug: "tango",
                    href: "/classes/tango",
                    image: {
                        src: "/images/styles/tango.jpeg",
                        alt: "Tango class",
                    },
                },
                {
                    id: "style-yoga",
                    name: "Yoga",
                    slug: "yoga",
                    href: "/classes/yoga",
                    image: {
                        src: "/images/styles/yoga.jpeg",
                        alt: "Yoga class",
                    },
                },
                {
                    id: "style-tai-chi",
                    name: "Tai Chi",
                    slug: "tai-chi",
                    href: "/classes/tai-chi",
                    image: {
                        src: "/images/styles/tai-chi.jpeg",
                        alt: "Tai Chi class",
                    },
                },
            ] satisfies ClassStyleTile[],
        },

        aboutTeaser: {
            overline: "Our story",
            title: "Rooted in London, reaching for excellence",
            body: [
                "Founded at the historic County Hall, our school brings together rigorous technical training and a deeply supportive community.",
                "Whether you are taking your first plié or preparing for vocational study, our faculty guides every student with patience and precision.",
            ],
            cta: {
                label: "About the school",
                href: "/about",
                variant: "secondary",
            },
            image: {
                src: "/images/about/teaser.svg",
                alt: "Students and teachers in the County Hall venue corridor",
            },
        },

        newsletter: {
            overline: "Join our circle",
            title: "Newsletter & social",
            description:
                "Follow our journey and receive curated updates on classes, performances, and exclusive offers.",
            placeholder: "Email address",
            submitLabel: "Sign up",
            socialHeading: "Connect with us",
        },

        discover: {
            overline: "Discover your next step",
            title: "Find your rhythm",
            description: "Dance, move and discover something new at County Hall.",
            cta: {
                label: "Explore our classes",
                href: "/classes-info",
                variant: "primary",
            } satisfies CtaButton,
        },
    },

    pages: {
        common: {
            viewCourseLink: "View course →",
            eventDetailsLink: "Details →",
        },

        timetable: {
            meta: {
                title: "Timetable & Booking",
                description:
                    "View the weekly class timetable and book your place at County Hall Dance Centre.",
            },
            hero: {
                overline: "Plan your classes",
                title: "Timetable & Booking",
                subtitle:
                    "Browse classes, workshops and events by month. Dates follow London time. Check each event’s location and filter by type, day and style.",
            } satisfies PageHeroContent,
            trial: {
                id: "trial",
                overline: "New to CHDPAS?",
                title: "Book a taster trial",
                body: "Select a suitable class from the timetable below, then choose the trial option at checkout. Our team will welcome you on arrival.",
                cta: {
                    label: "Book",
                    href: "https://my.classmanager.com/county-hall-dance-centre/classes?mode=enrol",
                    variant: "secondary",
                    external: true,
                },
            },
            booking: {
                title: "Class timetable",
                description:
                    "Browse weekly and monthly classes below. Explore our classes to find out more about each dance style and how to join.",
                placeholderLabel: "Booking widget placeholder",
                placeholderHint:
                    "Replace this container with your ClassForKids, bsport, or other embed code.",
                providerNote:
                    "Real-time booking is handled by our external provider. CHDPAS does not process class payments on this website.",
                image: {
                    src: "/images/timetable/class-schedule.jpg",
                    alt: "Class schedule for 14 to 20 September 2026 at County Hall Dance & Performing Arts School",
                    width: 853,
                    height: 1024,
                },
            } satisfies BookingEmbed,
            grid: {
                prevWeek: "Previous week",
                thisWeek: "This week",
                nextWeek: "Next week",
                goToDate: "Go to date",
                legend: "Class styles",
                venueNote:
                    "The venue can be used privately when there are no classes. Reservations are possible.",
            },
            newcomerNote:
                "New to the Centre? Get in touch and we'll help you choose the right class. WeChat: 18518614868.",
            helpLinks: [
                { label: "Browse Classes", href: "/classes-info" },
                { label: "Contact us", href: "/contact" },
            ] satisfies Link[],
        },

        classes: {
            meta: {
                title: "Classes",
                description:
                    "Adult classes in Contemporary, Chinese Dance, Tango, Yoga and Tai Chi at County Hall Dance Centre.",
            },
            hero: {
                overline: "Find your style",
                title: "Classes",
                subtitle:
                    "Adult dance and movement classes for every background and level. Beginners welcome.",
            } satisfies PageHeroContent,
            intro: "Explore adult classes in Contemporary, Chinese Dance, Tango, Yoga and Tai Chi. Every class is clearly labelled Beginner, Open Level or Intermediate.",
            cta: {
                label: "View timetable",
                href: "/timetable",
                variant: "primary",
            },
            detailLabels: {
                about: "About {name}",
                formats: "Our {name} classes",
                expect: "What to expect",
                askUs: "Ask us a question",
                backLink: "Class Descriptions & Instructors",
                instructor: "Instructor",
            },
            styles: [
                {
                    slug: "contemporary",
                    name: "Contemporary",
                    metaDescription:
                        "Explore contemporary dance, movement and expression at County Hall Dance & Performing Arts School in London. Find class and booking information.",
                    hero: {
                        overline: "Weight, space and expression",
                        title: "Contemporary Dance",
                        subtitle:
                            "Bring technique and imagination together through the many possibilities of movement.",
                        image: {
                            src: "/images/styles/contemporary.jpeg",
                            alt: "Contemporary dance class",
                        },
                    },
                    instructor: {
                        name: "Christina Lai & Yvonne Wang",
                        role: "Contemporary dance teacher",
                        bio: "Ka Ki Christina Lai and Ying Yen (Yvonne) Wang are London-based contemporary dance artists, choreographers and co-founders of C(P)LAY. Both hold an MA in Dance Performance from the University of the Arts London and have worked with internationally recognised choreographers and directors, including Yeji Kim, Dickson Mbi, Hannes Langolf and Theo Clinkard. Their choreographic work explores human connection, physicality and contemporary experiences through movement, and has been presented internationally, including at FUSE International Festival, Pavilion Dance South West and Sadler’s Wells.",
                        image: {
                            src: "/images/faculty/Christina-Lai-Yvonne-Wang.jpeg",
                            alt: "Ka Ki Christina Lai and Ying Yen (Yvonne) Wang",
                        },
                    },
                    about: {
                        "title": "Movement with room for expression",
                        "paragraphs": [
                            "Contemporary dance finds expression in the way a body moves: the sweep of an arm, the momentum of a turn or a change of direction. It can be fluid, sharp, grounded or expansive, with space for different dancers to bring their own qualities to a phrase.",
                            "Technique and creativity work side by side. Learning movement gives you something to work with; playing with its timing, energy and intention can make it feel entirely different. That relationship is part of what makes contemporary dance so rewarding to learn."
                        ]
                    },
                    formats: [
                        {
                            "name": "Contemporary Dance",
                            "summary": "Our weekly Contemporary Dance class brings this varied discipline into the studio at County Hall."
                        }
                    ],

                    instructorHeading: "Meet your instructors",
                    closing: {
                        "title": "Join the class",
                        "body": "Find the next session below. If you are new to contemporary dance, ask us about the experience expected before booking."
                    },
                    cta: {
                        label: "View the timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    formatSection: {
                        "title": "Two distinct sessions"
                    },
                    slug: "chinese-dance",
                    name: "Chinese Dance",
                    metaDescription:
                        "Learn about Chinese dance and the Class 1 and Soft Training sessions listed at County Hall Dance & Performing Arts School in London.",
                    hero: {
                        overline: "Form and expression",
                        title: "Chinese Dance",
                        subtitle:
                            "Expressive movement and a rich dance tradition, with Chinese Classical Dance and Soft Training at County Hall.",
                        image: {
                            src: "/images/styles/chinese-dance.jpeg",
                            alt: "Chinese dance class",
                        },
                    },
                    instructor: {
                        name: "RCDance Lisa Lin",
                        role: "Chinese dance teacher",
                        bio: "Lisa Lin from RCDance is a classically trained dance artist and educator specialising in traditional Chinese dance, ethnic and folk dance forms, choreography, and performance pedagogy. She earned her Bachelor’s degree in Dance and Practice from Nanjing University of the Arts and later completed her Master’s degree in Dance Practice and Performance at Roehampton University, London, where she further refined her artistic research and contemporary performance language.",
                        image: {
                            src: "/images/faculty/RCDance-Lisa.jpeg",
                            alt: "RCDance Lisa Lin",
                        },
                    },
                    about: {
                        "title": "Expression in every gesture",
                        "paragraphs": [
                            "In Chinese Classical Dance, a glance, a curve of the arm and a turn of the torso can work together to give a movement its meaning. Rhythm and breath shape the phrasing, connecting technical detail with expression.",
                            "Chinese dance encompasses many classical, folk and ethnic traditions. Our programme focuses primarily on Chinese Classical Dance, with Soft Training offered as a separate session."
                        ]
                    },
                    formats: [
                        {
                            "name": "Chinese Dance: Class 1",
                            "summary": "Our main Chinese Classical Dance session, centred on this expressive form and its coordinated use of the body, arms and gaze.",
                            "title": "Chinese Classical Dance",
                            "image": {
                                "src": "/images/classes/chinese-dance/chinese-classical-dance-class.jpg",
                                "alt": "Participants practising Chinese Classical Dance with raised arms in a studio.",
                                "width": 1536,
                                "height": 2048
                            }
                        },
                        {
                            "name": "Chinese Dance: Soft Training",
                            "summary": "A separate Chinese Dance session. For the current class content and advice on suitability, please speak with us before booking.",
                            "image": {
                                "src": "/images/classes/chinese-dance/chinese-dance-soft-training.jpg",
                                "alt": "Participants stretching beside a ballet barre during Chinese Dance Soft Training.",
                                "width": 1536,
                                "height": 2048
                            },
                            "title": "Soft Training"
                        }
                    ],


                    instructorHeading: "Meet your instructor",
                    closing: {
                        "title": "Join our Chinese Dance programme",
                        "body": "Find Chinese Classical Dance and Soft Training on the timetable, or ask us which session would suit you."
                    },
                    cta: {
                        label: "View the timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    formatSection: {
                        "title": "Beginner and Advanced classes"
                    },
                    slug: "tango",
                    name: "Tango",
                    metaDescription:
                        "Get to know Argentine tango at County Hall Dance & Performing Arts School in London, with Beginner and Advanced classes. View the timetable.",
                    hero: {
                        overline: "Music and connection",
                        title: "Argentine Tango",
                        subtitle:
                            "Music, connection and the pleasure of a dance that unfolds one step at a time.",
                        image: {
                            src: "/images/styles/tango.jpeg",
                            alt: "Tango class",
                        },
                    },
                    instructor: {
                        name: "Rene Hellemons",
                        role: "Tango teacher",
                        bio: "Rene is an experienced Argentine Tango dancer, instructor and performer. With a background in Ballroom and Latin dance, he has spent many years developing his expertise in Argentine Tango, studying with some of the most renowned and influential teachers in Argentina and Europe.",
                        moreBio: [
                            "In 2008, Rene co-founded Tango-Fever in London with his dance partner Hiba Faisal. Since then, they have taught and performed internationally, including at the renowned DNI Tango School in Buenos Aires.",
                        ],
                        image: {
                            src: "/images/faculty/Rene.jpeg",
                            alt: "Rene Hellemons",
                        },
                    },
                    about: {
                        "title": "A conversation on the dance floor",
                        "paragraphs": [
                            "Argentine tango is a social, improvised dance with roots in Argentina and Uruguay. Partners respond to the music and to each other, finding expression in a walk, a turn or a well-timed pause. Its embrace, rhythms and movement vocabulary give it a character distinct from ballroom tango.",
                            "Learning tango means developing balance, musicality and clear communication through movement. You are welcome to join our Beginner or Advanced class on your own; there is no need to bring a dance partner."
                        ],
                        "image": {
                            "src": "/images/classes/tango/argentine-tango-class.jpg",
                            "alt": "Pairs practising Argentine tango in a mirrored dance studio.",
                            "width": 4000,
                            "height": 3000
                        }
                    },
                    formats: [
                        {
                            "name": "Argentine Tango: Beginner",
                            "summary": "Begin with the foundations: walking, balance and the communication between leading and following. These are the building blocks of an improvised social dance."
                        },
                        {
                            "name": "Argentine Tango: Advanced",
                            "summary": "For dancers with Argentine tango experience who want to continue learning. If you are returning after a break or joining from another class, we can help you decide whether this is the right session."
                        }
                    ],


                    instructorHeading: "Meet your instructor",
                    closing: {
                        "title": "Join us for tango",
                        "body": "Choose your class and find the next session on the timetable."
                    },
                    cta: {
                        label: "View the timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    formatSection: {
                        "title": "Three ways to flow"
                    },
                    slug: "yoga",
                    name: "Yoga",
                    metaDescription:
                        "Explore Gentle Flow, Vinyasa Flow and Inside Flow yoga at County Hall Dance & Performing Arts School in London. View the timetable and booking information.",
                    hero: {
                        overline: "Breath and movement",
                        title: "Yoga",
                        subtitle:
                            "Find your pace with Gentle Flow, Vinyasa Flow and music-led Inside Flow at County Hall.",
                        image: {
                            src: "/images/styles/yoga.jpeg",
                            alt: "Yoga class",
                        },
                    },
                    instructor: {
                        name: "Kasen Zhao",
                        role: "Yoga teacher",
                        bio: "Kasen Zhao is the founder of Sen Yoga, a certified Yoga Alliance instructor and Stott Pilates instructor with over eight years of experience. Specialising in Vinyasa, Inside Flow and Yin Yoga, he combines mindful movement, breathwork and alignment to help students build strength, find balance and cultivate inner peace.",
                        image: {
                            src: "/images/faculty/Kasen.jpeg",
                            alt: "Kasen Zhao",
                        },
                    },
                    additionalInstructors: [
                        {
                            name: "Debbie Bhowmik",
                            role: "Gentle Flow Yoga Instructor",
                            bio: "Debbie Bhowmik is a London-based yoga teacher and founder of The Joy of Yoga. Her journey began in 2005, and she went on to train as a yoga teacher in Rishikesh, India, in 2015.",
                            moreBio: [
                                "With a background in Chromatic Yoga and Inside Flow, Debbie brings a thoughtful, welcoming approach to her teaching. She believes yoga begins with the breath and that everyone should feel able to take part, whatever their age or experience.",
                                "At County Hall, Debbie teaches Wednesday evening Gentle Flow Yoga, offering beginners a supportive space to explore movement, breathing and relaxation at their own pace.",
                            ],
                            image: {
                                src: "/images/faculty/debbie-bhowmik-gentle-flow-yoga.jpg",
                                alt: "Debbie Bhowmik, a yoga teacher, smiling with her hands together in front of her chest.",
                            },
                        },
                    ],
                    about: {
                        "title": "Space for your practice",
                        "paragraphs": [
                            "Yoga offers time to pay attention to how you move and how you feel in the moment. Rooted in a tradition that extends beyond physical exercise, its movement practice brings posture, breath and concentration together.",
                            "At County Hall, you can choose from three flow formats, each with a different rhythm. You might prefer the unhurried pace of Gentle Flow, the continuity of Vinyasa or the musical choreography of Inside Flow."
                        ],
                        "image": {
                            "src": "/images/classes/yoga/yoga-class.jpg",
                            "alt": "People practising yoga on mats in a bright wooden-floor studio.",
                            "width": 4000,
                            "height": 3000
                        }
                    },
                    formats: [
                        {
                            "name": "Gentle Flow",
                            "summary": "A slower-paced flowing practice, with time to settle into postures and move thoughtfully between them.",
                            "taughtBy": "Wednesday evenings with Debbie Bhowmik"
                        },
                        {
                            "name": "Vinyasa Flow",
                            "summary": "A flowing sequence in which movement is coordinated with the breath. The emphasis is on the connection between postures as well as the postures themselves."
                        },
                        {
                            "name": "Inside Flow",
                            "summary": "Music shapes this practice. A choreographed sequence builds towards a song, bringing the rhythm of the music, movement and breath together."
                        }
                    ],


                    instructorHeading: "Meet your instructors",
                    closing: {
                        "title": "Make time for yoga",
                        "body": "Find a session that suits your week. If you have questions about what to bring or access to the studio, we are happy to help."
                    },
                    cta: {
                        label: "View the timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    slug: "tai-chi",
                    name: "Tai Chi",
                    metaDescription:
                        "Learn about Tai Chi and find the class timetable for County Hall Dance & Performing Arts School in London, with booking and contact information.",
                    hero: {
                        overline: "Attention in movement",
                        title: "Tai Chi",
                        subtitle:
                            "Give your attention to balance, coordination and the way one movement leads into the next.",
                        image: {
                            src: "/images/styles/tai-chi.jpeg",
                            alt: "Tai Chi class",
                        },
                    },
                    instructor: {
                        name: "Xintian Zhao",
                        role: "Tai Chi teacher",
                        bio: "Xintian is a dancer and choreographer based in London. She graduated from the Northern School of Contemporary Dance in 2024. Prior to that, she received seven years of professional ballet training at the Shanghai Ballet School, before switching her major to choreography at university. She is currently working as a freelance artist in London, and also teaches and performs at the Confucius Institute at Goldsmiths, University of London.",
                        image: {
                            src: "/images/faculty/coming.svg",
                            alt: "Xintian Zhao",
                        },
                    },
                    about: {
                        "title": "The detail in a slower movement",
                        "paragraphs": [
                            "Tai Chi, or Taijiquan, has its roots in Chinese martial arts. Its connected movements draw attention to posture and balance: how weight passes from one foot to the other, how a turn begins and how the whole body moves together.",
                            "A slower pace gives you time to notice details that are easy to miss. A small adjustment can change the feel of a movement, making the practice an absorbing study of coordination rather than simply a sequence to remember."
                        ]
                    },
                    formats: [
                        {
                            "name": "Tai Chi",
                            "summary": "Our weekly Tai Chi class offers a regular opportunity to practise at County Hall."
                        }
                    ],

                    instructorHeading: "Meet your instructor",
                    closing: {
                        "title": "Practise Tai Chi with us",
                        "body": "View the next session and booking details below. For questions about the class or joining, get in touch."
                    },
                    cta: {
                        label: "View the timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
            ] satisfies ClassStylePage[],
        },

        courses: {
            meta: {
                title: "Courses",
                description:
                    "Term-length dance and performing arts courses with structured progression at County Hall Dance Centre.",
            },
            hero: {
                overline: "Structured progression",
                title: "Courses",
                subtitle:
                    "Immersive term programmes designed to deepen technique, artistry, and performance readiness.",
            } satisfies PageHeroContent,
            intro: "Courses differ from drop-in classes. They follow a curated syllabus across a full term, culminating in an informal sharing or assessment where appropriate.",
            detailLabels: {
                duration: "Duration",
                schedule: "Schedule",
                price: "Price",
                includes: "What's included",
                backLink: "All courses",
            },
            items: [
                {
                    id: "course-1",
                    slug: "junior-ballet-foundation",
                    title: "Junior Ballet Foundation",
                    term: "Autumn Term 2026",
                    level: "Beginner to Elementary",
                    excerpt:
                        "A twelve-week introduction to classical ballet for ages 6 to 9.",
                    image: {
                        src: "/images/courses/junior-ballet.svg",
                        alt: "Junior ballet foundation course",
                    },
                    href: "/courses/junior-ballet-foundation",
                    metaDescription:
                        "Twelve-week junior ballet foundation course for ages 6 to 9 at County Hall Dance Centre.",
                    duration: "12 weeks",
                    schedule: "Saturdays, 10:00 to 11:00",
                    price: "£168 per term",
                    description: [
                        "This course introduces young dancers to the fundamentals of ballet posture, port de bras, and basic allegro.",
                        "Classes are taught in a nurturing environment with clear expectations and plenty of encouragement.",
                    ],
                    includes: [
                        "Weekly 60-minute class",
                        "Course handbook and practice notes",
                        "End-of-term venue sharing",
                    ],
                    cta: {
                        label: "Enrol via timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    id: "course-2",
                    slug: "teen-contemporary-intensive",
                    title: "Teen Contemporary Intensive",
                    term: "Autumn Term 2026",
                    level: "Intermediate",
                    excerpt:
                        "Develop contemporary technique, improvisation, and performance skills.",
                    image: {
                        src: "/images/courses/teen-contemporary.svg",
                        alt: "Teen contemporary intensive course",
                    },
                    href: "/courses/teen-contemporary-intensive",
                    metaDescription:
                        "Intermediate contemporary course for teens at County Hall Dance Centre.",
                    duration: "10 weeks",
                    schedule: "Wednesdays, 17:30 to 19:00",
                    price: "£195 per term",
                    description: [
                        "Students explore release technique, contact principles, and choreographic tasks across a focused ten-week block.",
                        "The course prepares dancers for school showcases and optional audition pieces.",
                    ],
                    includes: [
                        "Weekly 90-minute class",
                        "Guest artist Q&A session",
                        "Performance workshop",
                    ],
                    cta: {
                        label: "Enrol via timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    id: "course-3",
                    slug: "adult-ballet-open",
                    title: "Adult Ballet Open",
                    term: "Rolling enrolment",
                    level: "All levels",
                    excerpt:
                        "A welcoming ballet class for adults, for beginners and returners alike.",
                    image: {
                        src: "/images/courses/adult-ballet.svg",
                        alt: "Adult ballet open course",
                    },
                    href: "/courses/adult-ballet-open",
                    metaDescription:
                        "Open-level adult ballet course at County Hall Dance Centre, London.",
                    duration: "6-week blocks",
                    schedule: "Mondays, 19:00 to 20:15",
                    price: "£96 per block",
                    description: [
                        "Rebuild strength and grace at the barre and in centre, with modifications offered throughout.",
                        "Each block introduces new enchaînements while revisiting core principles.",
                    ],
                    includes: [
                        "Weekly 75-minute class",
                        "Technique notes via email",
                        "Optional end-of-block class video",
                    ],
                    cta: {
                        label: "Enrol via timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
                {
                    id: "course-4",
                    slug: "musical-theatre-performance",
                    title: "Musical Theatre Performance",
                    term: "Spring Term 2027",
                    level: "Intermediate to Advanced",
                    excerpt:
                        "Triple-threat training culminating in a staged musical excerpt.",
                    image: {
                        src: "/images/courses/musical-theatre.svg",
                        alt: "Musical theatre performance course",
                    },
                    href: "/courses/musical-theatre-performance",
                    metaDescription:
                        "Musical theatre performance course for intermediate and advanced students.",
                    duration: "14 weeks",
                    schedule: "Saturdays, 13:00 to 16:00",
                    price: "£320 per term",
                    description: [
                        "Sing, dance, and act your way through a selected musical number, rehearsed for a small invited audience.",
                        "Vocal coaching and ensemble work are integrated throughout the term.",
                    ],
                    includes: [
                        "Weekly 3-hour session",
                        "Vocal warm-up resources",
                        "Costume hire for final sharing",
                    ],
                    cta: {
                        label: "Enrol via timetable",
                        href: "/timetable",
                        variant: "primary",
                    },
                },
            ] satisfies CourseDetail[],
        },

        events: {
            meta: {
                title: "What's On",
                description:
                    "Masterclasses, workshops, and performances at County Hall Dance Centre.",
            },
            hero: {
                overline: "",
                title: "What's On",
                subtitle:
                    "Discover performances, workshops, dance events and special experiences at County Hall.",
            } satisfies PageHeroContent,
            intro: "Discover performances, workshops, dance events and special experiences at County Hall.",
            filters: {
                all: "All",
                events: "Events",
                workshops: "Workshops",
                masterclass: "Masterclasses",
                empty: "Nothing in this category yet. Check back soon.",
            },
            items: [
                maggiesCatsEvent,
                randomDancePartyEvent,
                withinOneRoomEvent,
                anActorsWorkWithAnObjectEvent,
                {
                    id: "2026-halloween",
                    slug: "halloween-pumpkin-carving-workshop",
                    sessions: publicSessionsForEvent(
                        "halloween-pumpkin-carving-workshop",
                    ),
                    listingCategory: "workshop",
                    title: "Halloween Pumpkin Carving Workshop",
                    date: "Saturday 31 October 2026, 1:00pm to 5:00pm",
                    dateIso: "2026-10-31",
                    location: "County Hall Dance Centre, London SE1 7PB",
                    excerpt:
                        "Get creative this Halloween with an afternoon of pumpkin carving, followed by a costume show, special awards and professional photography. Fun for all ages!",
                    description: [
                        "Join us at County Hall Dance Centre for a creative and fun-filled Halloween afternoon! Perfect for adults and children alike, our Pumpkin Carving Workshop is a chance to get into the Halloween spirit, make something of your own and enjoy a festive afternoon together.",

                        "The afternoon begins with a hands-on pumpkin carving workshop, where you can create your very own Jack-o'-Lantern. Later, the celebrations continue with a Halloween Costume Show, complete with special awards and a professional photographer to capture the occasion.",

                        "# Programme",

                        "13:00: Pumpkin Carving Workshop. Carve and decorate your own Halloween pumpkin and bring your Jack-o'-Lantern to life.",

                        "15:00: Halloween Costume Show. Dress up as your favourite character, show off your Halloween look and join in the fun!",

                        "# Costume Show & Awards",

                        "The costume show will feature three special awards:",

                        "Best Costume Award: Celebrating the most creative and impressive outfit.",

                        "Best Makeup Award: Recognising imaginative Halloween makeup.",

                        "Best Performance Award: For a standout performance during the costume show.",

                        "A professional photographer will be present to capture the fun and memorable moments throughout the afternoon.",

                        "# Tickets",

                        "£45: With Costume.",

                        "£55: Without Costume.",

                        "# Event Details",

                        "Date: Saturday 31 October 2026.",

                        "Time: 1:00pm to 5:00pm.",

                        "Venue: County Hall Dance Centre, London SE1 7PB.",

                        "Suitable for adults and children.",

                        "For booking enquiries and further information, please contact info@countyhalldancecentre.com.",
                    ],
                    image: {
                        src: "/images/events/2026/halloween/halloween-cover.jpg",
                        alt: "Halloween pumpkins and decorations",
                    },
                    inlineGalleries: [
                        {
                            beforeHeading: "Programme",
                            images: [
                                {
                                    src: "/images/events/2026/halloween/halloween-poster-1.jpeg",
                                    alt: "Halloween Costume Show and Pumpkin Workshop poster",
                                },
                                {
                                    src: "/images/events/2026/halloween/halloween-poster-2.jpeg",
                                    alt: "Halloween Costume Play and Pumpkin Carving Workshop poster",
                                },
                            ],
                        },
                    ],
                    bookNow: {
                        label: "Enquire Now",
                        href: "/contact",
                        variant: "primary",
                    },
                },
                {
                    id: "event-1",
                    slug: "memory-of-china",
                    sessions: publicSessionsForEvent("memory-of-china"),
                    relationship: "organised",
                    organiser: "County Hall Dance & Performing Arts School",
                    partners: [
                        "Sen Yoga",
                        "RCDance",
                        "Yi Crafts",
                        "Lotus Realm",
                        "Inkjoygraphy",
                        "County Hall Arts",
                    ],
                    listingCategory: "event",
                    title: "Memory of China: Chinese Traditional Arts and Culture Festival",
                    date: "Saturday 3 to Sunday 4 October 2026, 12:00 to 17:30 each day",
                    dateIso: "2026-10-04",
                    location: "Members' Terrace, County Hall",
                    excerpt:
                        "A two-day celebration of traditional Chinese arts and culture at County Hall, with dance, yoga, calligraphy, crafts and hands-on experiences.",
                    description: [
                        "The Memory of China Festival comes to County Hall this October for a two-day celebration of traditional Chinese arts and culture, bringing together dance, wellbeing, craftsmanship and cultural exchange in the heart of London's South Bank.",
                        "Across Saturday 3 and Sunday 4 October, County Hall Dance Centre will host a varied programme of performances, workshops and hands-on experiences. From the 2nd UK Chinese Yoga Festival, Chinese classical and ethnic dance to calligraphy, acupressure and Yunnan cultural showcases, the weekend offers different ways to discover and experience Chinese culture. Cultural exhibitions, traditional crafts, hands-on activities, a makers' market and tea culture will also feature throughout the festival.",
                        "Saturday's programme has been created especially with the Chinese community in mind and will be presented in Chinese and English, while Sunday's programme will be led primarily in English for international and local audiences. Everyone is welcome to join, and no previous experience is required.",
                        "The festival is presented by County Hall Dance Centre in collaboration with County Hall Arts, as part of a growing programme celebrating dance, culture and artistic collaboration at County Hall.",
                        "# Saturday, 3 October 2026",
                        "12:00: Market Area Opens. Makers' market open.",
                        "13:00 to 15:00 to 2nd UK Chinese Yoga Festival. An afternoon dedicated to yoga, movement and wellbeing, featuring MYRing Yoga, Yin-Yang Balance, an interactive session and prize draw. £36 per person, payable on the day at the venue. Check-in from 12:30.",
                        "15:00 to 15:20: Yunnan Cultural Showcase. Discover the diverse cultural traditions of Yunnan through an introduction to the region and its heritage.",
                        "15:20 to 15:25: Dai Ethnic Dance Performance: Wan Tao. A performance showcasing the movement and traditions of Dai ethnic dance.",
                        "15:25 to 15:40: Miao Ethnic Dance Performance: Cai Tang & Cultural Showcase. A Miao dance performance accompanied by an introduction to Miao culture and traditions.",
                        "15:45 to 17:00: Acupressure Workshop. A practical workshop introducing participants to acupressure and traditional approaches to wellbeing.",
                        "17:00 to 17:30: Chinese Classical Dance Performance & Experience Class. An evening performance followed by an opportunity to experience Chinese classical dance. £10 per person, payable on the day at the venue.",
                        "# Sunday, 4 October 2026",
                        "12:00: Market Area Opens. Makers' market open.",
                        "13:00 to 14:30: Yoga Experience. An accessible introduction to yoga and movement, open to participants of all experience levels. £10 per person, payable on the day at the venue.",
                        "14:35 to 14:40: Chinese Fusion Fan Veil Belly Dance. A short performance combining fan choreography with belly dance.",
                        "14:50 to 15:20: Classical Dance Performance: The Old Story & Experience Class. A Chinese classical dance performance followed by an experience class inviting participants to explore the movement for themselves. £10 per person, payable on the day at the venue.",
                        "15:20 to 15:35: East-West Cultural Harmony Music Society. Enjoy a live performance featuring music from Game of Thrones, Jasmine Flower and I Love You.",
                        "15:35 to 17:30: Chinese Calligraphy Paper Scroll Workshop. Discover Chinese calligraphy and create your own paper scroll in a guided hands-on workshop. £12 per person / £20 for two people, payable on the day at the venue.",
                        "16:00 to 16:20: Yunnan Cultural Showcase. An introduction to the diverse cultural traditions and heritage of Yunnan.",
                        "16:25 to 16:30: Chinese Classical Dance Performance: Bu Gua. A performance showcasing the movement and traditions of Chinese dance.",
                        "16:30 to 16:35: Dai Ethnic Dance Performance: Wan Tao & Cultural Showcase. The festival concludes with Dai dance and an introduction to Dai culture and traditions.",
                        "# Entry & Booking",
                        "The festival is primarily a walk-in event, and visitors are welcome to drop in throughout the weekend.",
                        "Selected workshops and experience sessions require a participation fee, payable on the day at the venue. Visitors wishing to take part in these activities, prize draws and other festival activities are encouraged to register in advance via Eventbrite. Places are limited and subject to availability.",
                        "# Organisers",
                        "Organised by County Hall Dance & Performing Arts School. Co-organised by Sen Yoga, RCDance, Yi Crafts, Lotus Realm and Inkjoygraphy.",
                        "# Finding Us",
                        "Members' Terrace, The Queen's Walk, County Hall, Riverside Building, London SE1 7PB.",
                        "You should reach the County Hall Members' Terrace via the Queen's Walk on the riverside of the building. Look out for the gate leading to a staircase upwards, signposted for the Peacock Restaurant. This entrance is found between the London Dungeon and Shrek's Adventure on the Queen's Walk.",
                        "Should you have any questions regarding this festival, please contact us at info@countyhalldancecentre.com.",
                    ],
                    inlineGalleries: [
                        {
                            beforeHeading: "Saturday, 3 October 2026",
                            images: [
                                {
                                    src: "/images/events/2026/memory-of-china/memory-of-china-schedule-saturday.png",
                                    alt: "Memory of China festival schedule for Saturday 3 October 2026",
                                },
                                {
                                    src: "/images/events/2026/memory-of-china/memory-of-china-schedule-sunday.png",
                                    alt: "Memory of China festival schedule for Sunday 4 October 2026",
                                },
                            ],
                        },
                    ],
                    image: {
                        src: "/images/events/2026/memory-of-china/gallery-09.jpg",
                        alt: "Festival performers and guests with Chinese flags on Members' Terrace, Big Ben behind",
                    },
                    bookNow: {
                        label: "Book Now",
                        href: "https://www.eventbrite.co.uk/e/memory-of-china-chinese-traditional-arts-culture-festival-at-county-hal-tickets-2001937386614",
                        external: true,
                        variant: "primary",
                    },
                    tickets: [
                        {
                            label: "Saturday tickets",
                            href: "https://www.eventbrite.co.uk/e/2002061300243",
                            external: true,
                            variant: "primary",
                        },
                        {
                            label: "Sunday tickets",
                            href: "https://www.eventbrite.co.uk/e/2002061318297",
                            external: true,
                            variant: "secondary",
                        },
                    ],
                },
                {
                    id: "event-2",
                    slug: "four-seasons-festival",
                    organiser: "County Hall Arts",
                    sessions: publicSessionsForEvent("four-seasons-festival"),
                    listingCategory: "event",
                    title: "Four Seasons Festival",
                    date: "Saturday 24 to Sunday 25 October 2026",
                    dateIso: "2026-10-25",
                    location: "Riverside Building, County Hall",
                    excerpt:
                        "As the Leaves Turn, Autumn 2026: a seasonal celebration of music, dance, visual arts, film, performances and creative workshops at County Hall.",
                    description: [
                        "# Four Seasons Festival",

                        "The Four Seasons Festival is a seasonal multidisciplinary cultural programme at County Hall, bringing together music, visual art, film, dance, workshops, performance, storytelling and participatory experiences.",

                        "More than a programme of individual events, each edition is developed around a central theme or idea, creating opportunities for audiences to enjoy the arts in unexpected combinations and to take part rather than simply observe.",

                        "County Hall is an integral part of the festival. Its architecture, history and spaces shape each season, from performances and screenings to creative workshops and collaborative installations. By bringing cultural experiences into different parts of the building and its surroundings, the festival invites people to encounter County Hall in new ways.",

                        "# As the Leaves Turn, Autumn 2026",

                        "The latest edition of the festival is As the Leaves Turn, celebrating autumn as a season of change and transformation.",

                        "Following the energy and optimism of Under the Same Sun, this autumn edition explores the next stage of the journey: recognising what has flourished, celebrating what has been achieved, and embracing the changes that prepare us for a new beginning. Growth is not only about moving forward. Nature teaches us that every season has its purpose, and that change often begins with the courage to let go.",

                        "# Seeds of Change, Spring 2026",

                        "The inaugural Four Seasons Festival was Seeds of Change, a celebration of beginnings, growth and possibility.",

                        "The programme included classical music concerts, a sitar and tabla performance with Afternoon Chai, guided tours of County Hall and its surroundings, storytelling with children's author Vivian French, clay workshops, performances by emerging young musicians and a curated short-film screening.",

                        "At the heart of the season was the idea of the seed: something small with the potential to grow and make an impact.",

                        "# Under the Same Sun, Summer 2026",

                        "The second edition, Under the Same Sun, continued the festival's exploration of growth with a particular focus on collaboration.",

                        "Creating opportunities for different artistic practices to intersect, the festival featured live music and dance, improvisational concerts, craft activities for children and collaborative artworks. The season became a celebration of collective creativity, exploring what can emerge when artists, audiences and different art forms come together.",

                        "The Four Seasons Festival is led by County Hall Arts' Music Director Emma Arizza and Resident Artist Yasemin Gava.",
                    ],
                    image: {
                        src: "/images/events/2026/four-seasons-festival/gallery-01.jpg",
                        alt: "Concert in the County Hall atrium during the Four Seasons Festival",
                    },
                    gallery: [
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-01.jpg",
                            alt: "Concert in the County Hall atrium during the Four Seasons Festival",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-02.jpg",
                            alt: "Saxophone and accordion performance beside colourful sculptures at County Hall",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-03.jpeg",
                            alt: "Musicians and dancers with programme booklets at the Four Seasons Festival",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-04.jpg",
                            alt: "Guided tour near the South Bank Lion with Big Ben in the background",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-05.jpg",
                            alt: "Visitors adding paper leaves to a tree mural at the Four Seasons Festival",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-06.jpeg",
                            alt: "Outdoor dance and flute performance for Under the Same Sun at County Hall",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-07.jpeg",
                            alt: "Storytelling and craft workshop with author Vivian French at the festival",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-08.jpg",
                            alt: "Flute and harp performance in the County Hall atrium",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-09.jpeg",
                            alt: "Homemade cakes and treats served during the Four Seasons Festival",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-10.jpeg",
                            alt: "Short film screening as part of Seeds of Change at County Hall",
                        },
                        {
                            src: "/images/events/2026/four-seasons-festival/gallery-11.jpg",
                            alt: "Flute, piano and cello trio performing at the Four Seasons Festival",
                        },
                    ],
                    bookNow: {
                        label: "Details",
                        href: "/events/four-seasons-festival",
                        variant: "primary",
                    },
                    descriptionCtas: [
                        {
                            paragraphIndex: 6,
                            label: "More Details",
                            href: "https://www.countyhallarts.com/stories/four-seasons-festival",
                            external: true,
                            variant: "primary",
                        },
                    ],
                },
                lunchtimeConcertSeriesEvent,
                {
                    id: "event-4",
                    slug: "dance-meets-arts",
                    sessions: publicSessionsForEvent("dance-meets-arts"),
                    relationship: "organised",
                    organiser: "County Hall Dance & Performing Arts School",
                    partners: ["County Hall Arts"],
                    listingCategory: "event",
                    title: "Dance Meets Arts",
                    date: "Saturday 8 August 2026, 7:00pm to 8:30pm",
                    dateIso: "2026-08-08",
                    location: "Members' Terrace, County Hall",
                    excerpt:
                        "Dance Meets Arts at County Hall celebrates dance, music and visual arts on London's South Bank with free live performances.",
                    description: [
                        "Join us for an inspiring summer evening celebrating the dialogue between dance and the arts in one of London's most iconic cultural settings.",
                        "Dance Meets Arts is the inaugural event presented by County Hall Dance Centre in collaboration with County Hall Arts, exploring how movement can be inspired by painting, sculpture, music and architecture. Set against the spectacular backdrop of the River Thames and the London skyline, the evening invites audiences to experience dance not simply as performance, but as a living artistic conversation.",
                        "Throughout the evening, professional artists will present a series of performances inspired by works of visual art and music, demonstrating how different creative disciplines can influence and enrich one another. The event reflects County Hall Arts' vision of bringing together artists, audiences and ideas through meaningful cultural experiences.",
                        "Whether you are a dance enthusiast, an art lover, or simply looking for a unique summer evening on London's South Bank, Dance Meets Arts offers a warm welcome to everyone.",
                        "The evening also marks the introduction of the County Hall Dance Centre, a new artistic community dedicated to dance, creativity and cultural exchange. Guests will have the opportunity to meet the team, receive a free dance class, discover future classes and events, and learn more about becoming part of this exciting new initiative.",
                        "Admission is free.",
                        "# Programme",
                        "An Artistic Journey Through Movement. Dance performance inspired by the arts.",
                        "An inspiring programme featuring Contemporary Dance & Painting, Classical Ballet, Calligraphy & Dance, Live Piano & Violin, Tea Culture Performance, Tai Chi, Argentine Tango and an Interactive Dance Experience.",
                        "Should you have any questions, please contact us at info@countyhalldancecentre.com.",
                    ],
                    image: {
                        src: "/images/events/2026/dance-meets-arts/dance-meets-arts-cover.jpeg",
                        alt: "Dance Meets Arts at County Hall, celebrating dance, music and visual arts",
                    },
                    inlineGalleries: [
                        {
                            beforeHeading: "Programme",
                            variant: "autoplay",
                            images: Array.from({ length: 16 }, (_, index) => ({
                                src: `/images/events/2026/dance-meets-arts/gallery-${String(index + 1).padStart(2, "0")}.jpg`,
                                alt: "Dance Meets Arts performance and audience on the County Hall Members' Terrace",
                                width: 1024,
                                height: 682,
                            })),
                        },
                    ],
                    bookNow: {
                        label: "Details",
                        href: "/events/dance-meets-arts",
                        variant: "primary",
                    },
                },
                {
                    id: "event-5",
                    slug: "county-hall-dance-centre-opening-day",
                    sessions: publicSessionsForEvent(
                        "county-hall-dance-centre-opening-day",
                    ),
                    relationship: "organised",
                    organiser: "County Hall Dance & Performing Arts School",
                    listingCategory: "event",
                    title: "County Hall Dance Centre: Opening Day",
                    date: "Thursday 10 September 2026 · All day",
                    dateIso: "2026-09-10",
                    location: "County Hall Dance & Performing Arts School",
                    excerpt:
                        "County Hall Dance Centre opened its doors at County Hall on 10 September 2026.",
                    description: [
                        "The new centre is a home for dance, creativity and cultural exchange at County Hall on the South Bank.",
                    ],
                    image: {
                        src: "/images/events/2026/opening-day/opening-day-cover.jpg",
                        alt: "County Hall Dance Centre Opening Day",
                    },
                    gallery: [
                        {
                            src: "/images/events/2026/opening-day/ribbon-cutting.jpg",
                            alt: "Ribbon-cutting at County Hall Dance Centre Opening Day",
                        },
                        {
                            src: "/images/events/2026/opening-day/celebration-table.jpg",
                            alt: "Celebration table at the Opening Day",
                        },
                        {
                            src: "/images/events/2026/opening-day/dressing-room.jpg",
                            alt: "Dressing area and costume rails at Opening Day",
                        },
                        {
                            src: "/images/events/2026/opening-day/bouquet.jpg",
                            alt: "Flowers marking County Hall Dance Centre Opening Day",
                        },
                        {
                            src: "/images/events/2026/opening-day/crest.jpg",
                            alt: "County Hall Dance Centre crest on Opening Day",
                        },
                    ],
                    bookNow: {
                        label: "Details",
                        href: "/events/county-hall-dance-centre-opening-day",
                        variant: "primary",
                    },
                },
                {
                    id: "milonga-ojo-opening-2026",
                    slug: "milonga-ojo-opening-night",
                    sessions: publicSessionsForEvent(
                        "milonga-ojo-opening-night",
                    ),
                    listingCategory: "event",
                    title: "Milonga ¡Ojo! Opening Night",
                    date: "Saturday 26 September 2026, 19:00 to 23:00",
                    dateIso: "2026-09-26",
                    location: "County Hall Dance & Performing Arts School",
                    relationship: "hosted",
                    hostedAt: "County Hall Dance & Performing Arts School",
                    excerpt:
                        "An opening night of tango, connection and dancing on the South Bank, with René, Silvia and DJ Silvia Bivolaru.",
                    description: [
                        "Welcome to Milonga ¡Ojo!, a new Saturday milonga at County Hall on London's South Bank, close to the London Eye.",
                        "Celebrate the opening night on the school's 200m² sprung wooden dance floor. The evening begins with a pre-milonga workshop with René & Silvia, followed by social dancing with DJ Silvia Bivolaru.",
                        "Bring your dancing shoes, your friends and your love for tango.",
                    ],
                    image: {
                        src: "/images/venue/wooden-floor-hall.jpg",
                        alt: "Wooden-floor dance space at County Hall Dance & Performing Arts School",
                    },
                    bookNow: {
                        label: "Details",
                        href: "/events/milonga-ojo-opening-night",
                        variant: "primary",
                    },
                },
                {
                    id: "ceramics-yasemin-2026",
                    slug: "ceramics-workshop-with-yasemin",
                    sessions: publicSessionsForEvent(
                        "ceramics-workshop-with-yasemin",
                    ),
                    listingCategory: "workshop",
                    title: "Ceramics Workshop with Yasemin",
                    date: "Saturday 17 October 2026, 16:30 to 18:00",
                    dateIso: "2026-10-17",
                    location: "County Hall Dance & Performing Arts School",
                    relationship: "organised",
                    organiser: "County Hall Dance & Performing Arts School",
                    partners: ["Yasemin Gava"],
                    excerpt:
                        "Make ceramic flowers in a creative, hands-on workshop with Yasemin Gava.",
                    description: [
                        "Our first ceramics workshop at County Hall Dance & Performing Arts School, led by Yasemin Gava (@yasemingava.art).",
                        "Make flowers in a creative ceramics session: slow down, get hands-on and create something with your own hands.",
                        "Part of our growing programme of creative workshops and community experiences. Create, connect and belong.",
                    ],
                    image: {
                        src: "/images/venue/gallery-01.jpg",
                        alt: "Venue at County Hall Dance & Performing Arts School",
                    },
                    bookNow: {
                        label: "Details",
                        href: "/events/ceramics-workshop-with-yasemin",
                        variant: "primary",
                    },
                },
            ] satisfies EventCard[],
            categories: [
                {
                    slug: "milonga",
                    meta: {
                        title: "Milonga",
                        description:
                            "Tango milonga social dance events at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Milonga",
                        subtitle:
                            "Social tango evenings with live and recorded music in our South Bank venue.",
                    },
                    intro: "Join us for regular milongas, welcoming social dance nights for tango dancers of every level.",
                    sections: [
                        { id: "upcoming", title: "Upcoming milongas" },
                        { id: "what-to-expect", title: "What to expect" },
                    ],
                },
                {
                    slug: "social-dance-nights",
                    meta: {
                        title: "Social Dance Nights",
                        description:
                            "Themed social dance evenings at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Social Dance Nights",
                        subtitle:
                            "Themed evenings celebrating dance styles, music and community.",
                    },
                    intro: "From salsa socials to cross-style celebrations, our social nights are open to adults who love to move and connect.",
                    sections: [
                        { id: "upcoming", title: "Upcoming social nights" },
                        { id: "how-to-join", title: "How to join" },
                    ],
                },
                {
                    slug: "workshops",
                    meta: {
                        title: "Workshops",
                        description:
                            "Dance and movement workshops at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Workshops",
                        subtitle:
                            "One-off intensives and taster sessions with guest artists and faculty.",
                    },
                    intro: "Workshops offer a focused opportunity to explore a style, technique or theme in a single session or short series.",
                    sections: [
                        { id: "upcoming", title: "Upcoming workshops" },
                        { id: "booking", title: "Booking" },
                    ],
                },
                {
                    slug: "masterclasses",
                    meta: {
                        title: "Masterclasses",
                        description:
                            "Guest artist masterclasses at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Masterclasses",
                        subtitle:
                            "Learn from visiting artists and specialists in intimate venue settings.",
                    },
                    intro: "Masterclasses bring professional artists to County Hall for intensive teaching sessions across styles and levels.",
                    sections: [
                        { id: "upcoming", title: "Upcoming masterclasses" },
                        { id: "levels", title: "Levels & requirements" },
                    ],
                },
                {
                    slug: "performances",
                    meta: {
                        title: "Performances",
                        description:
                            "Performances and showcases at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Performances",
                        subtitle:
                            "Ticketed showcases, sharings and performance events throughout the year.",
                    },
                    intro: "Celebrate the work of our community in performances ranging from informal sharings to ticketed showcase evenings.",
                    sections: [
                        { id: "upcoming", title: "Upcoming performances" },
                        { id: "tickets", title: "Tickets" },
                    ],
                },
                {
                    slug: "cross-arts-events",
                    meta: {
                        title: "Cross-Arts Events",
                        description:
                            "Dance Meets Arts cross-disciplinary events at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "What's On",
                        title: "Cross-Arts Events",
                        subtitle:
                            "Where dance meets music, visual art and international cultural exchange.",
                    },
                    intro: "Our Dance Meets Arts programme brings together movement, live music, visual art and cultural celebration.",
                    sections: [
                        { id: "programme", title: "Programme" },
                        { id: "upcoming", title: "Upcoming events" },
                    ],
                },
            ] satisfies (SectionedPageContent & { slug: string })[],
            detailLabels: {
                date: "Date",
                location: "Location",
                backLink: "← What's on",
                eventInformation: "Event information",
                organiser: "Organised by",
                partners: "In collaboration with",
                hostedAt: "Hosted at",
                promotedBy: "Promoted by",
                pastConcerts: "Past concerts",
                programme: "Programme sessions",
                booking: "Booking details",
                venuePending: "Venue to be confirmed",
                timePending: "Time to be confirmed",
                endPending: "End time to be confirmed",
                allDay: "All day",
                room: "Space",
                upcomingConcerts: "Upcoming concerts",
            },
            categoryLabels: {
                backLink: "← What's on",
            },
        },

        venueHire: {
            overview: {
                timetableNote:
                    "The timetable provides an overview of scheduled activities. Please contact us to confirm venue availability.",
                timetableLink: { label: "View timetable", href: "/timetable" },
                meta: {
                    title: "Space Hire",
                    description:
                        "Hire a 70 m² vinyl-floor venue or a 200 m² Sprung Wooden Floor Hall at County Hall on the South Bank. From £200 per hour, member rates available.",
                },
                hero: {
                    overline: "County Hall arts space",
                    title: "Space Hire",
                    subtitle:
                        "Two flexible spaces inside London's iconic County Hall, for rehearsals, classes, meetings, filming, parties, exhibitions and live events.",
                    image: {
                        src: "/images/hero/slide-5-venue.jpg",
                        alt: "Sunlit wooden-floor venue with tall windows at County Hall",
                    },
                },
                intro: "Set on the 2nd floor of County Hall on the South Bank, our venue offers around 300 m² of bright, versatile space with 4.5-metre ceilings. Hire the whole venue or book one of our two spaces separately: the 70 m² vinyl-floor venue for classes, rehearsals and smaller sessions, or the 200 m² Sprung Wooden Floor Hall for workshops, performances, parties and larger events. With Waterloo and Westminster stations each just a five-minute walk away, it's easy for your team, cast or guests to reach.",
                gallery: [
                    {
                        src: "/images/venue/gallery-01.jpg",
                        alt: "County Hall on the South Bank with the London Eye nearby",
                        width: 1024,
                        height: 447,
                    },
                    {
                        src: "/images/venue/gallery-02.jpg",
                        alt: "Sunset view of Westminster and the Thames from the South Bank",
                        width: 1024,
                        height: 519,
                    },
                    {
                        src: "/images/venue/gallery-03.jpg",
                        alt: "Classical stone facade of County Hall with columns and signage",
                        width: 1024,
                        height: 472,
                    },
                    {
                        src: "/images/venue/gallery-04.jpg",
                        alt: "County Hall and the London Eye seen from the River Thames",
                        width: 1024,
                        height: 576,
                    },
                    {
                        src: "/images/venue/gallery-05.jpg",
                        alt: "Historical photograph of County Hall beside the Thames",
                        width: 1024,
                        height: 486,
                    },
                ],
                spaces: {
                    title: "Our spaces",
                    items: [
                        {
                            id: "vinyl-venue",
                            title: "Vinyl-Floor Venue",
                            size: "70 m²",
                            floor: "Dance vinyl",
                            idealFor:
                                "Classes, rehearsals, auditions, small workshops and one-to-one sessions",
                            body: "A focused, practical venue with a professional vinyl dance floor, well suited to regular classes, rehearsals, auditions and smaller group sessions.",
                            image: {
                                src: "/images/venue/vinyl-floor.jpg",
                                alt: "Vinyl-floor dance venue with ballet barres and tall windows at County Hall",
                                width: 1024,
                                height: 768,
                            },
                        },
                        {
                            id: "wooden-hall",
                            title: "Sprung Wooden Floor Hall",
                            size: "200 m²",
                            floor: "Sprung wooden floor",
                            idealFor:
                                "Workshops, social dances, performances, parties, exhibitions and corporate events",
                            body: "Our largest space, with a sprung wooden floor and generous 4.5-metre ceilings, with room to move, perform, present or celebrate with larger groups.",
                            image: {
                                src: "/images/venue/wooden-floor-hall.jpg",
                                alt: "Sunlit wooden-floor hall with tall windows at County Hall",
                                width: 1024,
                                height: 768,
                            },
                        },
                    ],
                    wholeVenue:
                        "Book both spaces together for approx. 300 m² and up to 120 guests.",
                },
                facts: {
                    title: "Key facts",
                    items: [
                        "Approx. 300 m² in total",
                        "4.5 m ceiling height",
                        "Up to 120 guests",
                        "5 minutes' walk from Waterloo and Westminster",
                    ],
                },
                facilities: {
                    title: "Facilities & equipment",
                    includedNote:
                        "Included in every booking at no extra charge:",
                    items: [
                        "Tables and chairs",
                        "Wi-Fi",
                        "Power sockets",
                        "Lighting",
                        "Sound system",
                        "4 microphones",
                        "Kitchen",
                        "Tea and refreshment facilities",
                        "Toilets",
                        "Changing rooms",
                    ],
                    extraNote:
                        "You are welcome to bring your own equipment, set up and decorate the space, and bring your own catering and drinks.",
                },
                suitableFor: {
                    title: "Suitable for",
                    items: [
                        "Meetings",
                        "Training sessions",
                        "Rehearsals",
                        "Classes & workshops",
                        "Photo & film shoots",
                        "Live streams",
                        "Parties & celebrations",
                        "Exhibitions",
                        "Cultural events",
                    ],
                },
                pricing: {
                    title: "Pricing",
                    columns: ["", "Standard rate", "Member rate"],
                    rows: [
                        {
                            label: "Weekday, per hour",
                            standard: "£200",
                            member: "£100",
                        },
                        {
                            label: "Weekend daytime, per hour",
                            standard: "£200",
                            member: "£150",
                        },
                        {
                            label: "Half day",
                            standard: "£1,000",
                            member: "£500",
                        },
                    ],
                    notes: [
                        "Minimum booking: 1 hour.",
                        "Bookings are available until 18:00; evening bookings after 18:00 are not available.",
                        "Refundable security deposit: £100.",
                        "Prices are final, with no additional taxes or fees. All equipment is included.",
                        "Members of County Hall Dance Centre receive reduced hire rates.",
                    ],
                    membershipLink: {
                        label: "Learn about membership",
                        href: "/membership",
                        variant: "text",
                    },
                },
                howToBook: {
                    title: "How to book",
                    steps: [
                        {
                            title: "Enquire",
                            body: "Contact us through this website, our official WeChat (18518614868) or Instagram (@countyhalldancecentre). Please book at least one week in advance.",
                        },
                        {
                            title: "Confirm",
                            body: "We'll check availability and confirm your date, space and hours.",
                        },
                        {
                            title: "Pay",
                            body: "Full payment is due no later than three days before your booking, by bank transfer to our company account.",
                        },
                        {
                            title: "Arrive",
                            body: "Our on-site manager will welcome you and be available throughout your hire.",
                        },
                    ],
                },
                terms: {
                    title: "Booking terms",
                    items: [
                        {
                            title: "Cancellations and date changes",
                            body: "must be made at least three days before your booking. Cancellations made with less notice are non-refundable.",
                        },
                        {
                            title: "Extra time or changes to guest numbers",
                            body: "must be confirmed at least one day in advance.",
                        },
                        {
                            title: "Deposit:",
                            body: "your £100 deposit is refunded in full after your hire provided there is no damage. Any damage to the venue, furniture or equipment will be charged at cost.",
                        },
                        {
                            title: "House rules:",
                            body: "no pets, no smoking, no open flames and no illegal activity. Under-18s are not permitted. Maximum capacity is 120 people.",
                        },
                        {
                            title: "On-site support:",
                            body: "a venue manager is present during every booking.",
                        },
                    ],
                },
                cta: {
                    title: "Plan your booking",
                    body: "Tell us your preferred date, times, space and group size and we'll come back to you with availability.",
                    button: {
                        label: "Enquire about hire",
                        href: "/contact?subject=venue-hire",
                        variant: "primary",
                    },
                    secondaryButton: {
                        label: "Check availability",
                        href: "/timetable",
                        variant: "secondary",
                    },
                    secondary:
                        "Or message us on WeChat: 18518614868 · Instagram: @countyhalldancecentre",
                },
            },
            subpages: [
                {
                    slug: "space-booking",
                    meta: {
                        title: "Space Booking",
                        description:
                            "Enquire about venue hire at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "Venue Hire",
                        title: "Space Booking",
                        subtitle:
                            "Tell us your preferred date, activity and group size. We will respond with availability.",
                    },
                    intro: "Enquire via our Venue Hire form or email info@countyhalldancecentre.com. The form collects your preferred date and time, activity type, expected numbers, equipment needs and contact details.",
                    sections: [
                        { id: "how-to-book", title: "How to book" },
                        { id: "enquiry-form", title: "Enquiry form" },
                    ],
                },
            ] satisfies (SectionedPageContent & { slug: string })[],
        },

        privateLessons: {
            meta: {
                title: "Private Lessons & Experiences",
                description:
                    "Private dance lessons and bespoke experiences at County Hall: one-to-one coaching, couples' dance, wedding first dances and group events.",
            },
            hero: {
                overline: "Tailored for you",
                title: "Private Lessons & Experiences",
                subtitle:
                    "Personal coaching and bespoke dance experiences for individuals, couples, groups and organisations, in a beautiful venue at County Hall.",
            },
            intro: "Whether you want focused one-to-one coaching, a first dance to remember or a celebration your guests will talk about for years, we'll design a session around your goals, your group and your schedule. Every experience is led by experienced teachers and artists, and takes place in our venues on the South Bank.",
            sections: [
                {
                    id: "one-to-one",
                    title: "One-to-One Lessons",
                    body: "Our one-to-one lessons are built entirely around you. Every journey begins with a goal assessment, where your teacher gets to know your experience, strengths and ambitions, then designs a personalised training plan to match. Sessions can focus on technique, including strength, flexibility, control and precision, or on performance quality, musicality and stage presence. We also offer targeted preparation for dance exams and auditions, helping you refine your repertoire, build confidence and walk into the room ready. Whether you're an absolute beginner who prefers to learn privately or an experienced dancer refining the details, you'll progress faster with undivided attention and honest, supportive feedback.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/hero/slide-4.png",
                            alt: "One-to-one private dance lesson",
                        },
                        {
                            src: "/images/hero/slide-1.jpg",
                            alt: "Dancer in a private contemporary session",
                        },
                        {
                            src: "/images/hero/slide-6.jpg",
                            alt: "Instructor working with an individual student",
                        },
                    ],
                },
                {
                    id: "couples",
                    title: "Couples' Dance",
                    body: "Dancing together is one of the most joyful ways to connect. Our couples' sessions offer a relaxed, private setting where you can learn side by side. No experience needed. Celebrate an anniversary or special occasion with a memorable shared experience, surprise your partner with something new, or take your first steps into social dance and learn the essentials of leading, following and moving to music together. Your teacher will tailor the style and pace to you, whether you'd like a light-hearted one-off session or a series of lessons that builds real confidence on the dance floor. Many couples find it becomes a favourite ritual of their week.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/hero/slide-2.jpg",
                            alt: "Couple learning partner dance",
                        },
                        {
                            src: "/images/private-events/promo.svg",
                            alt: "Couples dance experience at County Hall",
                        },
                        {
                            src: "/images/hero/slide-5.jpg",
                            alt: "Pair practising movement in the venue",
                        },
                    ],
                },
                {
                    id: "wedding",
                    title: "First Wedding Dance",
                    body: "Your first dance should feel like you, and we'll help you make it unforgettable. We start by helping you choose or edit your song, then create choreography that suits your music, your style and your comfort level, from a simple, elegant sway to a fully staged performance with lifts and flourishes. We'll recommend how many rehearsals you need based on your wedding date and experience, and plan a clear schedule so there's no last-minute stress. Short on time? Our pre-wedding intensive sessions are designed to get you polished and confident in the final weeks. On the day, all you need to do is enjoy the moment.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/hero/slide-2.jpg",
                            alt: "Couple practising a wedding dance",
                        },
                        {
                            src: "/images/events/winter-showcase.svg",
                            alt: "Performance lighting in the venue",
                        },
                        {
                            src: "/images/hero/slide-4.png",
                            alt: "Private lesson for wedding preparation",
                        },
                    ],
                },
                {
                    id: "groups",
                    title: "Group Experiences",
                    body: "Celebrate with the people who matter most. Our group experiences are perfect for hen and stag parties, birthdays, reunions and friendship groups, and can welcome up to 120 guests. Choose from themed sessions across our styles: a tango taster, a K-Pop routine, a Chinese dance experience or a creative movement workshop. Our teachers will lead a fun, inclusive session that everyone can enjoy, whatever their experience. You're welcome to bring your own music and drinks to make the occasion truly yours, and we can help you plan timings, the space and the flow of the day so you can relax and enjoy the celebration with your guests.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/private-events/promo.svg",
                            alt: "Group dance experience",
                        },
                        {
                            src: "/images/events/musical-theatre.svg",
                            alt: "Musical theatre themed workshop",
                        },
                        {
                            src: "/images/hero/slide-3.jpg",
                            alt: "Group class in the venue",
                        },
                    ],
                },
                {
                    id: "corporate",
                    title: "Corporate Events",
                    body: "Bring your team together through movement. Our corporate sessions are an energising, inclusive alternative to the usual away day. No dance experience required. We design each event around your goals, whether that's building trust and communication, sparking creativity, welcoming new starters or simply giving your people a well-earned reward. Choose a short, high-energy session to open a conference, a half-day team-building workshop, or a full event combining movement with meetings in our fully equipped spaces, complete with sound system, microphones, tables and chairs. Sessions can be tailored to group size and schedule, and our team will handle the planning so you can focus on your people.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/hero/slide-3.jpg",
                            alt: "Corporate group movement session",
                        },
                        {
                            src: "/images/hero/slide-1.jpg",
                            alt: "Team workshop in the dance venue",
                        },
                        {
                            src: "/images/events/contemporary-intensive.svg",
                            alt: "Professional venue environment",
                        },
                    ],
                },
                {
                    id: "schools",
                    title: "Workshops for Organisations",
                    body: "We offer tailored dance and movement workshops for universities, colleges, community groups and cultural organisations. Led by experienced teachers and artists, workshops can introduce a new style, explore the cultural roots of forms such as classical Chinese dance and Tai Chi, or support creative, wellbeing and performance programmes. Every session is planned around your group's size, level and learning goals, and can be delivered as a one-off experience or a series. Tell us about your group and what you hope to achieve, and we'll put together a programme and quote that fits.",
                    cta: {
                        label: "Enquire",
                        href: "/contact?subject=private-lessons",
                        variant: "secondary",
                    },
                    gallery: [
                        {
                            src: "/images/events/ballet-masterclass.svg",
                            alt: "Young dancers in a workshop",
                        },
                        {
                            src: "/images/hero/slide-6.jpg",
                            alt: "Workshop session with students",
                        },
                        {
                            src: "/images/courses/junior-ballet.svg",
                            alt: "Ballet foundation class",
                        },
                    ],
                },
            ],
            howItWorks: {
                title: "How it works",
                steps: [
                    {
                        title: "Tell us your plans",
                        body: "the occasion, group size and preferred dates.",
                    },
                    {
                        title: "We design your session",
                        body: "style, teacher, length and a clear quote.",
                    },
                    {
                        title: "Enjoy the experience",
                        body: "arrive, relax and dance.",
                    },
                ],
            },
            cta: {
                title: "Plan your experience",
                body: "Send us a few details and our team will be in touch.",
                button: {
                    label: "Enquire now",
                    href: "/contact?subject=private-lessons",
                    variant: "primary",
                },
                secondary:
                    "WeChat: 18518614868 · Instagram: @countyhalldancecentre",
            },
        },

        classesInfo: {
            meta: {
                title: "Class Descriptions & Instructors",
                description:
                    "Class descriptions and instructor profiles for adult classes at County Hall Dance Centre.",
            },
            hero: {
                overline: "Classes",
                title: "Class Descriptions & Instructors",
                subtitle:
                    "Explore our adult dance and movement programme and meet the teaching team.",
            },
            intro: "Every class is clearly labelled Beginner, Open Level or Intermediate. Beginners welcome. No dance experience needed.",
            cardLink: "View class →",
            sections: [
                { id: "descriptions", title: "Class Descriptions" },
                { id: "instructors", title: "Instructors" },
            ],
        } satisfies SectionedPageContent & { cardLink: string },

        classBooking: {
            meta: {
                title: "Class Booking",
                description:
                    "Book adult dance and movement classes at County Hall Dance Centre.",
            },
            hero: {
                overline: "Classes",
                title: "Booking",
                subtitle:
                    "View live availability and reserve your place through our booking partner.",
            },
            intro: "Choose a class from the timetable and follow the booking link. Advance booking is recommended.",
            sections: [
                { id: "how-to-book", title: "How to book" },
                { id: "policies", title: "Booking policies" },
            ],
        } satisfies SectionedPageContent,

        membership: {
            overview: {
                meta: {
                    title: "Membership",
                    description:
                        "County Hall Dance Centre membership: monthly, quarterly and annual plans with member discounts, priority booking, community events and reduced venue hire.",
                },
                hero: {
                    overline: "Dance more, belong more",
                    title: "Membership",
                    subtitle:
                        "Make dance part of your week and become part of a creative community at London's iconic County Hall.",
                },
                intro: "Membership is the best way to experience County Hall Dance Centre. Choose a plan that suits your routine and enjoy classes across Contemporary, Chinese Dance, Tango, Yoga, Tai Chi and K-Pop, plus exclusive discounts, priority access to events and a friendly community of fellow movers. Whether you're starting out or deepening your practice, our members get more from every visit.",
                plans: {
                    title: "Plans",
                    items: [
                        {
                            id: "monthly",
                            title: "Monthly Membership",
                            price: "£[TBC] / month",
                            body: "Flexible and easy to start. Ideal if you want to build a regular practice without a long commitment.",
                        },
                        {
                            id: "quarterly",
                            title: "Quarterly Membership",
                            price: "£[TBC] / quarter",
                            body: "Three months of classes and member benefits, a great way to see real progress.",
                        },
                        {
                            id: "annual",
                            title: "Annual Membership",
                            price: "£[TBC] / year",
                            body: "Our best value. A full year of dance, community and member-only perks.",
                        },
                    ],
                    cta: {
                        label: "Join now",
                        href: "mailto:membership@countyhalldancecentre.com?subject=Membership%20enquiry",
                        variant: "primary",
                        external: true,
                    },
                },
                styles: {
                    title: "Class styles included",
                    items: [
                        "Contemporary",
                        "Chinese Dance",
                        "Tango",
                        "Yoga",
                        "Tai Chi",
                        "K-Pop",
                    ],
                },
                benefits: {
                    title: "Member benefits",
                    items: [
                        {
                            title: "Workshop & masterclass discounts",
                            body: "Save on workshops, masterclasses and intensive courses.",
                        },
                        {
                            title: "Priority registration",
                            body: "Be first to sign up for performances, showcases and special events.",
                        },
                        {
                            title: "Event ticket discounts",
                            body: "Reduced prices on performance and event tickets.",
                        },
                        {
                            title: "Merchandise discounts",
                            body: "Savings on County Hall merchandise, dancewear and dance shoes.",
                        },
                        {
                            title: "Reduced venue hire",
                            body: "Member rates on venue and practice-space hire (from £100 per hour on weekdays).",
                        },
                        {
                            title: "Partner offers",
                            body: "Exclusive discounts with our partner businesses.",
                        },
                        {
                            title: "Members-only events",
                            body: "Community classes, parties, theatre trips and social gatherings.",
                        },
                        {
                            title: "Member community",
                            body: "Join our private members' group to stay connected.",
                        },
                        {
                            title: "Refer a friend",
                            body: "Earn rewards when a friend joins.",
                        },
                        {
                            title: "Points & rewards",
                            body: "Collect points for attendance and redeem them for rewards.",
                        },
                    ],
                },
                howToJoin: {
                    title: "How to join",
                    steps: [
                        "Choose your plan.",
                        "Email us at membership@countyhalldancecentre.com with the plan you'd like.",
                        "Complete your registration and payment.",
                        "Start booking classes and enjoying your member benefits.",
                    ],
                },
                faq: {
                    title: "Membership FAQ",
                    items: [
                        {
                            id: "membership-faq-trial",
                            question: "Do you offer free trial classes?",
                            answer: "We don't offer free trial classes, but you're welcome to book a trial class before you join. Email membership@countyhalldancecentre.com and we'll gladly help you choose the class and plan that's right for you.",
                        },
                        {
                            id: "membership-faq-styles",
                            question: "Which classes are included?",
                            answer: "Membership covers our class styles: Contemporary, Chinese Dance, Tango, Yoga, Tai Chi and K-Pop.",
                        },
                        {
                            id: "membership-faq-hire",
                            question:
                                "How do I get member rates for venue hire?",
                            answer: "Simply mention your membership when you enquire.",
                        },
                    ],
                },
                cta: {
                    title: "Ready to join?",
                    body: "Email our membership team and we'll help you find the plan that suits you best.",
                    button: {
                        label: "Join now",
                        href: "mailto:membership@countyhalldancecentre.com?subject=Membership%20enquiry",
                        variant: "primary",
                        external: true,
                    },
                    secondary: "membership@countyhalldancecentre.com",
                },
            },
            subpages: [
                {
                    slug: "member-benefits",
                    meta: {
                        title: "Member Benefits",
                        description:
                            "Benefits of membership at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "Membership",
                        title: "Member Benefits",
                        subtitle:
                            "A more flexible way to keep dancing, join events and belong to the community.",
                    },
                    intro: "Membership offers ongoing access to classes, events and community benefits. Details to be confirmed before launch.",
                    sections: [
                        { id: "benefits", title: "What's included" },
                        { id: "how-to-join", title: "How to join" },
                    ],
                },
                {
                    slug: "monthly-passes",
                    meta: {
                        title: "Monthly Passes",
                        description:
                            "Monthly pass options at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "Membership",
                        title: "Monthly Passes",
                        subtitle:
                            "Flexible monthly options for regular class attendance.",
                    },
                    intro: "Monthly passes will be published with validity, cancellation policy and transferability before online booking opens.",
                    sections: [
                        { id: "pass-options", title: "Pass options" },
                        { id: "terms", title: "Terms" },
                    ],
                },
                {
                    slug: "booking-access",
                    meta: {
                        title: "Booking Access",
                        description:
                            "Member booking access at County Hall Dance Centre.",
                    },
                    hero: {
                        overline: "Membership",
                        title: "Booking Access",
                        subtitle:
                            "How members reserve classes and events through our booking system.",
                    },
                    intro: "Members will receive booking access through our online timetable and companion app. Details to follow via our app partner.",
                    sections: [
                        { id: "member-booking", title: "Member booking" },
                        { id: "support", title: "Support" },
                    ],
                },
            ] satisfies (SectionedPageContent & { slug: string })[],
        },

        about: {
            meta: {
                title: "About Us",
                description:
                    "Discover County Hall Dance Centre: dance classes, creative workshops and live performances at London's iconic County Hall.",
            },
            hero: {
                overline: "Our school",
                title: "About County Hall Dance Centre",
                subtitle:
                    "Discover dance, movement and creative experiences at London's iconic County Hall",
                image: {
                    src: "/images/about/teaser.svg",
                    alt: "County Hall Dance venue",
                },
            } satisfies PageHeroContent,
            story: {
                title: "Our story",
                paragraphs: [
                    "County Hall Dance Centre (CHDC), also known as County Hall Dance & Performing Arts School (CHDPAS), is a creative space for dance, movement and the performing arts, located at London's iconic County Hall.",
                    "We bring together regular dance and movement classes, creative workshops, live performances and opportunities for artistic collaboration. Whether you're taking your first steps in dance, developing your skills or exploring new artistic experiences, we welcome people of different backgrounds and levels of experience.",
                    "The Centre is a new home for dance, movement and creativity in the heart of London. Located inside the iconic County Hall on the South Bank, the Centre brings together the best dance classes, workshops, social dances, private experiences and special events. More than a dance venue, it is a welcoming creative community where people can move, learn, connect and enjoy the arts together.",
                ],
                gallery: [
                    {
                        src: "/images/about/story-gallery-01.jpg",
                        alt: "County Hall on the South Bank viewed from the River Thames, with the London Eye beside it",
                        width: 1024,
                        height: 576,
                    },
                ],
            },
            values: {
                overline: "What guides us",
                title: "Our values",
                items: [
                    {
                        title: "Mission",
                        description:
                            "To make high-quality dance and mind-body classes open, welcoming, and connected in the heart of London.",
                    },
                    {
                        title: "Vision",
                        description:
                            "To grow from a dedicated professional dance space into a creative destination that brings together dance, performing arts, music, visual arts, and international cultural exchange.",
                    },
                    {
                        title: "Philosophy",
                        description:
                            "Move. Create. Connect. Belong. Helping adults of every background and level of experience build confidence, wellbeing, and a sense of belonging through the arts.",
                    },
                    {
                        title: "Safeguarding",
                        description:
                            "Robust policies ensuring every student feels secure and supported.",
                    },
                ],
            },
            cta: {
                title: "Visit us",
                body: "We welcome you to County Hall on the South Bank. Come and see the studios, ask about classes, or arrange a visit with our team. We'd love to meet you in person.",
                button: {
                    label: "Get in touch",
                    href: "/contact",
                    variant: "primary",
                },
            },
        },

        booking: {
            meta: {
                title: "Booking & Enquiries",
                description:
                    "Send a booking or general enquiry to County Hall Dance Centre, including venue hire, classes, membership and more.",
            },
            hero: {
                overline: "We'd love to hear from you",
                title: "Booking & Enquiries",
                subtitle:
                    "Complete the form below and our team will respond by email within two working days.",
            } satisfies PageHeroContent,
            form: {
                title: "Send an enquiry",
                description:
                    "Tell us what you are looking for: venue hire, class booking, membership or a general question.",
                submitLabel: "Send message",
                successMessage:
                    "Thank you, your enquiry has been received. We will be in touch shortly.",
                selectPlaceholder: "Select an option",
                action: "mailto:info@countyhalldancecentre.com",
                fields: [
                    {
                        name: "name",
                        label: "Full name",
                        type: "text",
                        placeholder: "Your name",
                        required: true,
                    },
                    {
                        name: "email",
                        label: "Email address",
                        type: "email",
                        placeholder: "you@example.com",
                        required: true,
                    },
                    {
                        name: "phone",
                        label: "Phone (optional)",
                        type: "tel",
                        placeholder: "+44 …",
                    },
                    {
                        name: "about",
                        label: "Enquiry about",
                        type: "select",
                        required: true,
                        options: [
                            { label: "Venue Hire", value: "venue-hire" },
                            {
                                label: "Classes Booking",
                                value: "classes-booking",
                            },
                            {
                                label: "Membership Booking",
                                value: "membership-booking",
                            },
                            {
                                label: "General Enquiry",
                                value: "general-enquire",
                            },
                        ],
                    },
                    {
                        name: "message",
                        label: "Message",
                        type: "textarea",
                        placeholder:
                            "Please include any relevant details: dates, class names, group size, etc.",
                        required: true,
                    },
                ] satisfies FormField[],
            },
        },

        contact: {
            meta: {
                title: "Contact",
                description:
                    "Contact County Hall Dance Centre about classes, membership, private lessons, workshops and venue hire at County Hall on London's South Bank.",
            },
            hero: {
                overline: "We'd love to hear from you",
                title: "Contact",
                subtitle:
                    "Questions about classes, courses, private events, or anything else. Send us a message.",
            } satisfies PageHeroContent,
            details: {
                title: "Venue details",
                address: [
                    "2nd Floor, County Hall Main Entrance",
                    "Belvedere Road",
                    "London SE1 7PB",
                ],
                phone: "+44 7728 617531",
                email: "info@countyhalldancecentre.com",
                hours: "Office hours: Mon to Fri, 9:00 to 17:30",
                wechat: "WeChat: 18518614868",
                instagramLabel: "Instagram: @countyhalldancecentre",
                instagramHref:
                    "https://www.instagram.com/countyhalldancecentre",
                membershipLabel:
                    "Membership enquiries: membership@countyhalldancecentre.com",
                membershipHref: "mailto:membership@countyhalldancecentre.com",
                gettingHere:
                    "Getting here: a five-minute walk from Waterloo and Westminster stations.",
            },
            map: {
                title: "Find us",
                embedUrl:
                    "https://maps.google.com/maps?q=County+Hall+Main+Entrance,+Belvedere+Road,+London+SE1+7PB&output=embed",
                directionsLabel: "Open in Google Maps →",
                directionsHref: "https://share.google/7weL1s5w3ItPjJyAZ",
            },
            form: {
                title: "Send an enquiry",
                description:
                    "Complete the form below and we will respond within two working days.",
                submitLabel: "Send message",
                successMessage:
                    "Thank you, your message has been received. We will be in touch shortly.",
                selectPlaceholder: "Select an option",
                action: "mailto:info@countyhalldancecentre.com",
                fields: [
                    {
                        name: "name",
                        label: "Full name",
                        type: "text",
                        placeholder: "Your name",
                        required: true,
                    },
                    {
                        name: "email",
                        label: "Email address",
                        type: "email",
                        placeholder: "you@example.com",
                        required: true,
                    },
                    {
                        name: "phone",
                        label: "Phone (optional)",
                        type: "tel",
                        placeholder: "+44 …",
                    },
                    {
                        name: "subject",
                        label: "Subject",
                        type: "select",
                        required: true,
                        options: [
                            { label: "General enquiry", value: "general" },
                            { label: "Classes & timetable", value: "classes" },
                            { label: "Membership", value: "membership" },
                            {
                                label: "Private lessons & experiences",
                                value: "private-lessons",
                            },
                            { label: "Venue hire", value: "venue-hire" },
                            { label: "Events", value: "events" },
                            {
                                label: "Teaching opportunities",
                                value: "teaching-opportunities",
                            },
                            {
                                label: "Partnerships & collaborations",
                                value: "partnerships-collaborations",
                            },
                            { label: "Other enquiry", value: "other" },
                        ],
                    },
                    {
                        name: "subjectOther",
                        label: "Please specify (optional)",
                        type: "text",
                        placeholder: "e.g. press or lost property",
                        showWhen: { field: "subject", value: "other" },
                    },
                    {
                        name: "message",
                        label: "Message",
                        type: "textarea",
                        placeholder: "How can we help?",
                        required: true,
                        guidance: [
                            {
                                value: "teaching-opportunities",
                                text: "Please describe your teaching background, the classes you would like to teach and when you are available. You are welcome to include a link to your portfolio or professional profile. This form cannot take attachments, so please share a link rather than a CV.",
                            },
                        ],
                    },
                ] satisfies FormField[],
            },
        },
    },

    ui: {
        sectionedPage: {
            comingSoon: "Content for this section is coming soon.",
        },
        header: {
            mainNavigation: "Main navigation",
            mobileNavigation: "Mobile navigation",
            openMenu: "Open menu",
            closeMenu: "Close menu",
            submenuSuffix: " submenu",
        },
        hero: {
            featuredHighlights: "Featured highlights",
            slideNavigation: "Slide navigation",
            slidePrefix: "Slide",
        },
        booking: {
            preferDirectPrefix: "Prefer to reach us directly? Email",
            orCall: "or call",
        },
        form: {
            requiredMarker: " *",
        },
    },
} as const;

export type SiteSource = typeof siteSource;
