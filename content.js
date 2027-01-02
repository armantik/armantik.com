/*
  content.js: the one file you edit to add things to armantik.com.

  HOW TO
  1. Add an article, post or talk: copy one block in WRITING or TALKS, change the values, save, push.
  2. Add a lab guide: put the HTML file in /lab/ and copy one block in LAB.
  3. Hide something without deleting it: set  hidden: true  on that block.
  4. Hide or show a whole section: change the switch in SHOW below.
  5. Change the services: edit the SERVICES list (switch the whole section with show.services).
  6. Preview hidden things on the live site: open  https://armantik.com/?preview
     Hidden sections and items then appear with a yellow "hidden" tag. This is a convenience, not a lock:
     anyone who adds ?preview to the address sees them too, and everything in this file is public on GitHub.
     Never park anything private here.

  RULES
  - Dates are "YYYY-MM-DD" (or "YYYY-MM" if you only know the month). Lists sort newest first.
  - "href" for your own pages is relative to the site root, like "lab/two-sum.html".
    Anything starting with https:// opens in a new tab.
  - Keep every value in "double quotes" and end each block with a comma.
*/

window.SITE = {

  /* ---------- SHOW: switch whole sections on (true) or off (false) ---------- */
  show: {
    writing: true,       // articles and posts
    videos: true,        // the Videos page (/videos/) and its link in the menus
    talks: false,        // conference talks and meetups
    kairos: true,        // the "Now building" section
    services: false,     // the "How I can help" section (off until side work is approved)
    help: true,          // the "How I help" pages (/help/): their links in the menus, on the home page and on the card
    persianName: false   // your name in Persian in the footer (spelling is ready, just switch it on)
  },

  /* ---------- LINKS: leave a value empty ("") to hide that button ---------- */
  links: {
    // Your email is not written anywhere as text, so spam bots can't collect it. It is stored as scrambled
    // bytes, and pages only put it together after a person taps, scrolls or types. To change it, see
    // "Your email address and phone number" in README.md. Set it to [] to hide the email everywhere.
    emailBytes: [227, 115, 230, 230, 39, 231, 104, 235, 169, 33, 252, 125, 197, 166, 45, 227, 110, 228],
    // Your phone number is not here on purpose: it lives only on the card page (card/index.html).
    linkedin: "https://www.linkedin.com/in/arman-ajabkhani/",
    github: "",          // e.g. "https://github.com/your-username"
    medium: "https://armantik.medium.com/",
    youtube: "https://www.youtube.com/@Armantik-code",   // the Armantik channel: the YouTube buttons and the Subscribe link on /videos/
    // The "Ask me" buttons open this Google Form, "Ask Arman" in your Google Drive. Answers land in the
    // "Ask Arman (Responses)" sheet and Google emails you for each one. Set it to "" to hide every Ask me button.
    ask: "https://docs.google.com/forms/d/e/1FAIpQLSc_x_prXVaSssiuNMqdATwNN5P5FHgB2FE7v49tN9TM30wnEQ/viewform",
    // The id of the form's topic question, so the button on the interview prep page opens the form with
    // Interview prep already ticked. Get pre-filled link in the form shows it (entry. followed by digits).
    askTopicField: "entry.755961089"
  },

  /* ---------- LAB GROUPS: the three categories, in the order they appear ---------- */
  groups: [
    {
      id: "system-design",
      title: "System design",
      summary: "How real systems are put together: scaling from one server to millions, rate limiting, and the patterns behind AI systems."
    },
    {
      id: "algorithms",
      title: "Algorithms",
      summary: "The basic data structures, then classic coding problems, each solved several ways and run step by step next to the Java code. Links point to the problem statements; the solutions are my own."
    },
    {
      id: "java",
      title: "Java",
      summary: "Collections, concurrency, Spring, the JVM and everything around a Java backend, as a field guide and a searchable question bank."
    }
  ],

  /* ---------- LAB: interactive guides. group is one of the ids above ----------
     problems (optional): links to the problem statement on LeetCode and NeetCode. */
  lab: [
    /* System design */
    {
      title: "System Design Casebook",
      href: "lab/system-design-casebook.html",
      group: "system-design",
      summary: "From one server to millions of users: foundations, building blocks, simulators and 14 case studies from a URL shortener to a payment system.",
      tags: ["14 case studies", "simulators"],
      /* each case study has its own page; the Lab page shows a card for each under this group */
      parts: [
        { title: "URL shortener", href: "lab/system-design/url-shortener/index.html", summary: "Base62 codes from leased ID ranges, a cache in front of the store, and a 302 redirect.", tags: ["V.1", "Basic"] },
        { title: "News feed", href: "lab/system-design/news-feed/index.html", summary: "Push, pull or the hybrid every large feed uses, and what one post really costs.", tags: ["V.2", "Intermediate"] },
        { title: "Chat system", href: "lab/system-design/chat-system/index.html", summary: "WebSockets, Snowflake IDs and inbox queues, for users who are online or offline.", tags: ["V.3", "Intermediate"] },
        { title: "Notification system", href: "lab/system-design/notifications/index.html", summary: "Three channels and flaky providers: keep the channels apart and retry without sending twice.", tags: ["V.4", "Intermediate"] },
        { title: "Search autocomplete", href: "lab/system-design/autocomplete/index.html", summary: "A request on every keystroke: rank offline, then answer each prefix in milliseconds.", tags: ["V.5", "Intermediate"] },
        { title: "Web crawler", href: "lab/system-design/web-crawler/index.html", summary: "Fetch a billion pages politely, and never fetch or store the same page twice.", tags: ["V.6", "Intermediate"] },
        { title: "Nearby places", href: "lab/system-design/nearby-places/index.html", summary: "Databases index one dimension well and location has two: a geohash or a quadtree fixes that.", tags: ["V.7", "Intermediate"] },
        { title: "Ticket booking", href: "lab/system-design/ticket-booking/index.html", summary: "Thousands want the same seat in the same second, and exactly one buyer gets it.", tags: ["V.8", "Advanced"] },
        { title: "Ride sharing", href: "lab/system-design/ride-sharing/index.html", summary: "Hundreds of thousands of location updates a second, and no driver gets two rides.", tags: ["V.9", "Advanced"] },
        { title: "Video streaming", href: "lab/system-design/video-streaming/index.html", summary: "Spend compute once at upload to save bandwidth on every view.", tags: ["V.10", "Advanced"] },
        { title: "File sync", href: "lab/system-design/file-sync/index.html", summary: "Content hashed blocks, deduplication, and two edits at once that become a copy.", tags: ["V.11", "Advanced"] },
        { title: "Collaborative editor", href: "lab/system-design/collaborative-editor/index.html", summary: "Several people type into one paragraph, and everyone ends up with the same text.", tags: ["V.12", "Advanced"] },
        { title: "Distributed key value store", href: "lab/system-design/key-value-store/index.html", summary: "Dynamo piece by piece: partitions, quorums, vector clocks and what happens when nodes fail.", tags: ["V.13", "Advanced"] },
        { title: "Payment system", href: "lab/system-design/payment-system/index.html", summary: "Few payments, no room for error: never charge twice and never lose money.", tags: ["V.14", "Advanced"] }
      ]
    },
    {
      title: "Rate Limiter",
      href: "lab/rate-limiter.html",
      group: "system-design",
      summary: "Fixed window, sliding log, sliding counter and token bucket get the same traffic side by side. Watch which requests each one lets through.",
      tags: ["4 algorithms", "live traffic"]
    },
    {
      title: "AI Engineering Patterns",
      href: "lab/ai-engineering-patterns.html",
      group: "system-design",
      summary: "When to reach for prompting, RAG, workflows, agents or several agents, what each one costs, and a ticket to PR pipeline as a worked example.",
      tags: ["field guide", "Spring AI and LangGraph"]
    },

    /* Algorithms */
    {
      title: "Basic Data Structures",
      href: "lab/data-structures.html",
      group: "algorithms",
      summary: "Arrays, lists, stacks, queues, hash tables, trees, heaps, graphs and tries, each drawn by hand with what every operation costs and the Java class to use.",
      tags: ["10 structures", "drawn by hand"]
    },
    {
      title: "Two Sum",
      href: "lab/two-sum.html",
      group: "algorithms",
      summary: "Brute force, sort with two pointers, and two hash map versions, each run step by step next to its Java code.",
      tags: ["4 solutions", "hash map"],
      problems: [
        { site: "LeetCode", label: "1. Two Sum", href: "https://leetcode.com/problems/two-sum/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/two-integer-sum" }
      ]
    },
    {
      title: "Merge Intervals",
      href: "lab/merge-intervals.html",
      group: "algorithms",
      summary: "Sort and sweep once, build an overlap graph, or sweep a line over start and end events.",
      tags: ["3 solutions", "sorting"],
      problems: [
        { site: "LeetCode", label: "56. Merge Intervals", href: "https://leetcode.com/problems/merge-intervals/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/merge-intervals" }
      ]
    },
    {
      title: "Kth Largest Element",
      href: "lab/kth-largest.html",
      group: "algorithms",
      summary: "Sorting, a min heap, quickselect and counting, with every comparison and swap on screen.",
      tags: ["4 solutions", "heap"],
      problems: [
        { site: "LeetCode", label: "215. Kth Largest Element in an Array", href: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/kth-largest-element-in-an-array" }
      ]
    },
    {
      title: "Number of Islands",
      href: "lab/number-of-islands.html",
      group: "algorithms",
      summary: "Recursive DFS, BFS, an explicit stack and Union-Find on a map you can edit by clicking cells.",
      tags: ["4 solutions", "graphs"],
      problems: [
        { site: "LeetCode", label: "200. Number of Islands", href: "https://leetcode.com/problems/number-of-islands/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/count-number-of-islands" }
      ]
    },
    {
      title: "Word Search",
      href: "lab/word-search.html",
      group: "algorithms",
      summary: "Three backtracking versions: watch a path grow letter by letter, hit a dead end, and get undone.",
      tags: ["backtracking", "pruning"],
      problems: [
        { site: "LeetCode", label: "79. Word Search", href: "https://leetcode.com/problems/word-search/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/search-for-word" }
      ]
    },
    {
      title: "BFS and DFS",
      href: "lab/bfs-dfs.html",
      group: "algorithms",
      summary: "Breadth first and depth first search on a graph and a tree. The queue or the stack is the only real difference.",
      tags: ["graph and tree", "foundations"]
    },
    {
      title: "LRU and LFU Cache",
      href: "lab/lru-lfu-cache.html",
      group: "algorithms",
      summary: "How each cache picks what to evict, one operation at a time, with diagrams of the data structures underneath.",
      tags: ["design", "O(1) operations"],
      problems: [
        { site: "LeetCode", label: "146. LRU Cache", href: "https://leetcode.com/problems/lru-cache/" },
        { site: "NeetCode", label: "LRU Cache", href: "https://neetcode.io/problems/lru-cache" },
        { site: "LeetCode", label: "460. LFU Cache", href: "https://leetcode.com/problems/lfu-cache/" },
        { site: "NeetCode", label: "LFU Cache", href: "https://neetcode.io/problems/lfu-cache" }
      ]
    },
    {
      title: "Logger Rate Limiter",
      href: "lab/logger-rate-limiter.html",
      group: "algorithms",
      summary: "Three ways to suppress repeated log messages within 10 seconds, and how much each one keeps in memory.",
      tags: ["design", "3 solutions"],
      problems: [
        { site: "LeetCode", label: "359. Logger Rate Limiter", href: "https://leetcode.com/problems/logger-rate-limiter/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/logger-rate-limiter" }
      ]
    },
    {
      title: "Hit Counter",
      href: "lab/hit-counter.html",
      group: "algorithms",
      summary: "A queue of timestamps against a ring of buckets: same answers, very different memory under heavy traffic.",
      tags: ["design", "2 solutions"],
      problems: [
        { site: "LeetCode", label: "362. Design Hit Counter", href: "https://leetcode.com/problems/design-hit-counter/" },
        { site: "NeetCode", href: "https://neetcode.io/problems/design-hit-counter" }
      ]
    },

    /* Java */
    {
      title: "Java Collections Field Guide",
      href: "lab/java-collections.html",
      group: "java",
      summary: "Every collection worth knowing: what each operation costs, which problems it solves, and the mistakes that bite.",
      tags: ["complexity table", "pitfalls"]
    },
    {
      title: "Senior Java Backend Guide",
      href: "lab/java-backend-guide.html",
      group: "java",
      summary: "243 questions from Java fundamentals and concurrency to Spring, databases, Kafka, Kubernetes and production troubleshooting, each marked Basic or Advanced, with a short answer, code and follow-ups.",
      tags: ["243 questions", "22 topics", "basic and advanced"]
    }
  ],

  /* ---------- SERVICES: what you can help with (switch: show.services) ----------
     Each block is one card: a title, one sentence, and up to four points. */
  services: [
    {
      title: "System design and architecture review",
      summary: "A second pair of eyes on a design before you build it, or on a system that is starting to hurt.",
      points: ["Design document and API review", "Data model, consistency and scaling tradeoffs", "A written report with clear recommendations"]
    },
    {
      title: "Production readiness and reliability",
      summary: "Find the weak spots in a running system before your users do.",
      points: ["Performance and capacity check", "Failure modes, retries, timeouts and idempotency", "Observability gaps: metrics, tracing and alerts"]
    },
    {
      title: "AI in your backend",
      summary: "Bring LLMs into Java, Go or Python services in a way you can test, monitor and trust.",
      points: ["MCP servers and tool integrations", "RAG pipelines and agent workflows in Python (LangChain, LangGraph) or Java (Spring AI)", "Evals, guardrails and cost control"]
    },
    {
      title: "Modern Java and the JVM",
      summary: "Get more out of the platform you already run.",
      points: ["Upgrades to modern Java", "Virtual threads and concurrency", "Profiling, GC and dependency hygiene"]
    },
    {
      title: "Technical hiring",
      summary: "Interviews that find strong backend engineers and treat candidates well.",
      points: ["Design your interview loop and exercises", "System design and coding interviews", "Calibration with your team"]
    },
    {
      title: "Mentoring and team workshops",
      summary: "Help engineers grow toward senior and staff, using the Learning Lab as material.",
      points: ["One to one mentoring", "Workshops on system design, Java or AI engineering", "Onboarding paths for new joiners"]
    }
  ],

  /* ---------- WRITING: articles and posts ----------
     source: "Medium", "LinkedIn" or "armantik.com" (for pages in /writing/)
     Sorted newest first. The date is not shown on the site; it only sets the order.
     The home page shows the five newest. */
  writing: [
    {
      title: "AI coding interview: 4 questions about code AI wrote",
      date: "2027-01-02",
      href: "writing/2027-01-ai-coding-interview.html",
      source: "armantik.com",
      summary: "One expense agent and four questions: agent or workflow, why SQLite, how to avoid paying twice, and what to do with a receipt that gives orders. With a five minute whiteboard video."
    },
    {
      title: "API gateway vs load balancer vs reverse proxy: one question each",
      date: "2026-12-19",
      href: "writing/2026-12-api-gateway-load-balancer-reverse-proxy.html",
      source: "armantik.com",
      summary: "Three components in one place: one front address, which healthy copy to use and whether to allow requests. With a six minute whiteboard video."
    },
    {
      title: "Java, version by version: 8 to 28",
      date: "2026-12-19",
      href: "writing/2026-12-java-versions-8-to-28.html",
      source: "armantik.com",
      summary: "What each Java release from 8 to 28 added and why it matters, in one chart: the LTS versions, virtual threads, and what Java 28 brings in March 2027."
    },
    {
      title: "Making AI easy on Macs: when mlx-lm still beats Ollama in 2026",
      date: "2026-12-18",
      href: "https://armantik.medium.com/making-ai-easy-on-macs-when-mlx-lm-still-beats-ollama-in-2026-841306183a5b",
      source: "Medium",
      summary: "Ollama also works on Apple's MLX, so the performance difference on Macs has largely disappeared. However, mlx-lm continues to provide advantages for fine-tuning, converting models yourself and Python based control. With Qwen3.5 commands and an example in Python."
    },
    {
      title: "The HashMap order nobody promised",
      date: "2026-12-16",
      href: "writing/2026-12-java-hashmap-linkedhashmap-treemap.html",
      source: "armantik.com",
      summary: "Same four keys, three orders: why HashMap scrambles them, and when LinkedHashMap or TreeMap is the right map. With a five minute whiteboard video."
    },
    {
      title: "AI engineering patterns: prompting, RAG, workflows or agents",
      date: "2026-12-15",
      href: "https://armantik.medium.com/ai-engineering-patterns-prompting-rag-workflows-or-agents-884746f155c6",
      source: "Medium",
      summary: "How to pick the simplest pattern that does the job: what prompting, RAG, workflows and agents each cost, and where each one fails."
    },
    {
      title: "Scheduling dependent tasks: why it's 9, not 11",
      date: "2026-12-13",
      href: "writing/2026-12-dependent-task-scheduling.html",
      source: "armantik.com",
      summary: "Six tasks, some waiting on others: Kahn's algorithm for an order, BFS for the fewest rounds, and the critical path for the real answer. With a six minute whiteboard video."
    },
    {
      title: "The Java bug that passes every test",
      date: "2026-12-13",
      href: "writing/2026-12-java-concurrent-collections.html",
      source: "armantik.com",
      summary: "One line that loses data with two threads, and the three concurrent collections that fix it. With a five minute whiteboard video."
    },
    {
      title: "Stop fighting the JVM garbage collector",
      date: "2026-10-08",
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7513825841739350019/",
      source: "LinkedIn",
      summary: "The heap problem is usually the dependency tree, not the GC. Trust the collector until profiling proves otherwise."
    },
    {
      title: "Java finally gets a JSON API in the JDK",
      date: "2026-10-06",
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7513103698508632064/",
      source: "LinkedIn",
      summary: "A small JSON API is coming to the JDK as an incubator: parse and navigate JSON with no library. Jackson keeps its job."
    },
    {
      title: "When a coding agent leaks your screenshots",
      date: "2026-10-03",
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7512109223464521728/",
      source: "LinkedIn",
      summary: "The PixelLeak study, and why guardrails for agents belong at the level of actions, not prompts."
    },
    {
      title: "AI can do the work. It can't replace understanding",
      date: "2026-09-27",
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7509924046482849792/",
      source: "LinkedIn",
      summary: "Writing code matters less every year. Knowing when an answer is wrong matters more."
    },
    {
      title: "Where does Rust land in an MCP benchmark? I tried to find out",
      date: "2026-02-22",
      href: "https://armantik.medium.com/where-does-rust-land-in-an-mcp-benchmark-i-tried-to-find-out-4695909717b8",
      source: "Medium",
      summary: "I added a Rust server to an MCP benchmark of Java, Go, Node.js and Python. Rust served 4,806 requests a second in 10 MB of memory; Java and Go were faster, and every Rust tool call hit a 42 ms floor."
    },
    {
      title: "Resolving conflicts in teams: a real scenario and lessons learned",
      date: "2025-02-02",
      href: "https://armantik.medium.com/resolving-conflicts-in-teams-a-real-scenario-and-lessons-learned-a67e51e99e25",
      source: "Medium",
      summary: "An older Medium post. Remove hidden: true to show it.",
      hidden: true
    },
    {
      title: "Semantic versioning: clarity and predictability in software development",
      date: "2024-07-14",
      href: "https://armantik.medium.com/semantic-versioning-clarity-and-predictability-in-software-development-2c71ec350ab7",
      source: "Medium",
      summary: "An older Medium post. Remove hidden: true to show it.",
      hidden: true
    }
    /* Example of an article hosted on this site:
    ,{
      title: "What a year of AI-assisted Java taught me",
      date: "2026-11-02",
      href: "writing/2026-11-ai-assisted-java.html",
      source: "armantik.com",
      summary: "One sentence that makes people want to click."
    }
    */
  ],

  /* ---------- VIDEOS: the whiteboard explainers on YouTube (switch: show.videos) ----------
     yt: the video id (the part after watch?v=). length: as YouTube shows it.
     thumb: a 1280 x 720 JPG kept on this site, so nothing loads from YouTube before a visitor presses play.
     post (optional): the page on this site that goes with the video, and postLabel the words on its link.
     Sorted newest first. Set hidden: true while a video is private or unlisted on YouTube. */
  videos: [
    {
      hidden: true,   // remove once the video is public: 2 January 2027, 16:00 Stockholm
      title: "AI Coding Interview in 2027: 4 Questions About Code AI Wrote",
      date: "2027-01-02",
      yt: "xJwzGJrV_qk",
      length: "5:23",
      thumb: "assets/ai-coding-interview-video.jpg",
      alt: "Video thumbnail: Coding interview, AI allowed. Arman, drawn in ink with a yellow cap, looks confused next to a file called agent.py with one circled line.",
      summary: "AI wrote an expense agent and every test passes. Four questions the interviewer can still ask: agent or workflow, why SQLite, paid twice, and a receipt that gives orders.",
      post: "writing/2027-01-ai-coding-interview.html"
    },
    {
      title: "Reverse Proxy, Load Balancer or API Gateway? How to Choose",
      date: "2026-12-26",
      yt: "IDGPr1TByt4",
      length: "7:10",
      thumb: "assets/api-gateway-video.jpg",
      alt: "Video thumbnail: One NGINX, 3 jobs. Arman, drawn in ink with a yellow cap, thinks with his hand on his chin next to the labels reverse proxy, load balancer and gateway.",
      summary: "One shop example and three questions: how users reach the servers through one address, which healthy copy gets the request, and whether a request gets in at all.",
      post: "writing/2026-12-api-gateway-load-balancer-reverse-proxy.html"
    },
    {
      title: "Rate Limiter Algorithms: Sliding Window vs Token Bucket (Fixed Window, Log, Counter)",
      date: "2026-12-15",
      yt: "HwKRbexQ_A4",
      length: "5:26",
      thumb: "assets/rate-limiter-video.jpg",
      alt: "Video thumbnail: Rate Limiters, sliding window vs token bucket, with requests on a timeline from 0 to 3 seconds and a bucket of tokens.",
      summary: "Four rate limiters, all handling 20 requests with a 5 per second constraint, provide differing responses. Fixed window, sliding window log, sliding window counter and token bucket, and when to use each.",
      post: "lab/rate-limiter.html",
      postLabel: "Try it in the Lab"
    },
    {
      title: "AI Engineering Patterns Explained: Workflow vs Agent (Prompting, RAG, Multi Agent)",
      date: "2026-12-15",
      yt: "tw9AqHoA-kw",
      length: "4:54",
      thumb: "assets/ai-engineering-patterns-video.jpg",
      alt: "Whiteboard title card: AI Engineering Patterns, workflow or agent, five layers and one rule",
      summary: "A single bug report progresses through 5 levels: prompting, RAG, workflow, agent and multi agent. Choose the most basic solution which meets the requirement.",
      post: "lab/ai-engineering-patterns.html",
      postLabel: "Read the guide"
    },
    {
      title: "HashMap vs LinkedHashMap vs TreeMap: How Each Works Inside",
      date: "2026-12-28",
      yt: "-LhqajGhy30",
      length: "5:00",
      thumb: "assets/java-maps-video.jpg",
      alt: "Video thumbnail: Who scrambled my keys? Arman, drawn in ink with a yellow cap, scratches his head next to the labels HashMap, LinkedHashMap and TreeMap.",
      summary: "Add 30, 10, 40 and 20 to a HashMap and retrieve 20, 40, 10 and 30. Explained is why the order is changed and which maps to use for an LRU cache, nearest key and general key searches.",
      post: "writing/2026-12-java-hashmap-linkedhashmap-treemap.html"
    },
    {
      title: "Every Microservices Mistake Explained: 10 Mistakes vs 10 Fixes",
      date: "2026-12-13",
      yt: "ddJaSEnbHPQ",
      length: "4:06",
      thumb: "lab/system-design/microservices-mistakes.jpg",
      alt: "Whiteboard title card: Every Microservices Mistake, a trade off that solves some problems and creates new ones, ten mistakes and how to fix each one",
      summary: "Ten common errors relating to microservices, with corrective actions, including starting micro too early and using a common database, along with ignoring both timeouts and observability.",
      post: "lab/system-design-casebook.html#services",
      postLabel: "Read it in the Casebook"
    },
    {
      title: "Scheduling Dependent Tasks: Weighted vs Unweighted",
      date: "2026-12-13",
      yt: "ljoQzkraBao",
      length: "5:46",
      thumb: "assets/dependent-task-scheduling-video.jpg",
      alt: "Video thumbnail: Task Scheduling, Kahn plus Critical Path, next to a small graph of six tasks with the critical path drawn in red.",
      summary: "One graph. Two problems: what is the minimum number of rounds where tasks are unweighted and the least time required where they are weighted. Then, Kahn's algorithm and critical path.",
      post: "writing/2026-12-dependent-task-scheduling.html"
    },
    {
      title: "Java Concurrent Collections Explained: ConcurrentHashMap vs BlockingQueue",
      date: "2026-12-13",
      yt: "vlsSXF43Ebk",
      length: "4:52",
      thumb: "assets/concurrent-collections-video.jpg",
      alt: "Video thumbnail: Concurrent Collections in Java. Two threads point at a counter that went from 5 to 6, and the expected 7 is crossed out.",
      summary: "A single line of Java code which successfully passes tests but allows data to be lost where two threads are used. How both ConcurrentHashMap and BlockingQueue overcome this problem, and the one error which re-introduces the problem.",
      post: "writing/2026-12-java-concurrent-collections.html"
    }
  ],

  /* ---------- TALKS (hidden until show.talks is true) ---------- */
  talks: [
    /*
    {
      title: "Talk title",
      date: "2026-11-05",
      event: "Øredev, Malmö",
      href: "https://link-to-slides-or-video",
      summary: "One line about the talk."
    }
    */
  ]
};
