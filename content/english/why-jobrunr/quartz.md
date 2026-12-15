---
meta_title: "JobRunr vs Quartz Scheduler | Modern Java Alternative & Built-In UI"
title: "The Quartz alternative for modern Java teams"
description: "Looking for a Quartz Scheduler alternative or Quartz UI? Compare JobRunr and Quartz side by side with a 500k-job benchmark, built-in dashboard, zero-downtime migration steps, and transparent pricing."

minimal_nav: true
hide_header_bg: false

nav_anchors:
  - label: "Dashboard"
    href: "#dashboard"
  - label: "Code"
    href: "#code"
  - label: "Comparison"
    href: "#comparison"
  - label: "Migration"
    href: "#migration"
  - label: "Pricing"
    href: "#pricing"
  - label: "FAQ"
    href: "#faq"

sticky_bar:
  text: "Replace Quartz one job at a time. Uses your existing SQL database."
  share_label: "Email guide"
  cta_pro:
    label: "Start using JobRunr Pro"
    link: "start-jobrunr-pro/"
  cta_free:
    label: "Start for free"
    link: "get-started/"

hero:
  badge: "Quartz Scheduler Alternative for Java"
  title: "Replace Quartz with 1 line of Java. Keep your database."
  subtitle: "Run fire-and-forget, delayed, and cron jobs on the SQL database you already have, with a built-in dashboard, automatic retries, and side-by-side migration."
  cta_primary:
    label: "Start for free"
    link: "get-started/"
  cta_secondary:
    label: "See dashboard & code ↓"
    link: "#dashboard"
  note: "Free forever under LGPL 3.0."
  pro_fast_lane:
    prefix: "Need queues or workflows?"
    label: "Start using JobRunr Pro"
    link: "start-jobrunr-pro/"
  mobile_share_label: "On your phone? Email this migration guide to your work inbox"
  preview:
    aria_label: "JobRunr code and dashboard preview"
    code_tab_label: "Code: 24 lines → 1 lambda"
    ui_tab_label: "Built-in Dashboard"
    stack_badge: "Spring · Quarkus · Micronaut"
    competitor_summary:
      label: "Quartz Scheduler"
      badge: "24 lines + 11 QRTZ_ tables"
      code_hint: "implements Job + JobDetail + JobDataMap + Trigger + StdSchedulerFactory"
    jobrunr_label: "JobRunr"
    jobrunr_badge: "1 line + 5 tables"
    jobrunr_code: |
      // Fire-and-forget or cron on your existing SQL DB
      BackgroundJob.enqueue(() -> mailService.sendWelcome(userId));
      BackgroundJob.scheduleRecurrently("0 8 * * *",
          () -> reportService.sendDailySummary());
    maven:
      coordinate: "org.jobrunr:jobrunr-spring-boot-3-starter:9.0.3"
      button_label: "Copy Maven"
      copied_label: "Copied!"
      snippet: |
        <dependency>
          <groupId>org.jobrunr</groupId>
          <artifactId>jobrunr-spring-boot-3-starter</artifactId>
          <version>9.0.3</version>
        </dependency>
    ui_image: "/documentation/dashboard/jobs-overview.webp"
    ui_image_alt: "JobRunr built-in dashboard showing real-time job execution"
    tour_url: "https://finance.demo.jobrunr.io/tour"
    tour_cta_label: "Try live interactive demo"
    ui_caption: "Included out of the box in JobRunr OSS and JobRunr Pro. Click to open the live browser tour."
  intents:
    alternative:
      badge: "Modern Quartz Scheduler Alternative"
      title: "The Quartz alternative for modern Java teams"
      subtitle: "Schedule fire-and-forget, delayed, and cron jobs on the SQL database you already run. You get a built-in real-time dashboard, automatic retries, and 18x the throughput."
      default_tab: "code"
    ui:
      badge: "Quartz Scheduler UI & Monitoring Alternative"
      title: "Looking for a Quartz Scheduler UI? JobRunr builds the dashboard in."
      subtitle: "Stop querying QRTZ_ tables by hand or patching abandoned community UIs. JobRunr gives you real-time job monitoring, full stack traces, and one-click requeue out of the box."
      default_tab: "ui"
    migration:
      badge: "Zero-Downtime Quartz Migration"
      title: "Move off Quartz Scheduler one job at a time."
      subtitle: "JobRunr and Quartz share no tables and no threads, so both run safely side by side in the same Java application while you replace legacy Job classes with clean lambdas."
      default_tab: "code"
    vs:
      badge: "JobRunr vs Quartz Scheduler"
      title: "JobRunr vs Quartz: 18x throughput, 1 line of code, 1 built-in UI."
      subtitle: "Compare JobRunr and Quartz side by side on the same Postgres database: feature matrix, lock-free clustering architecture, migration path, and real pricing."
      default_tab: "code"

proof:
  quote: "Decathlon processes 50 million scans a day on JobRunr."
  detail: "1,000,000+ monthly downloads across finance, healthcare, and retail."

stats_link_label: "See the benchmark ↓"
stats:
  - value: "18x"
    text: "more jobs per second than Quartz in our public benchmark on the same Postgres database"
    url: "#benchmark"
  - value: "5 tables"
    text: "is all JobRunr adds to your SQL database, where Quartz creates 11 QRTZ_ tables"
  - value: "1 dashboard"
    text: "built right into JobRunr for every job and server, where Quartz ships no UI at all"

dashboard:
  title: "Looking for a Quartz scheduler UI? JobRunr includes one out of the box."
  paragraphs:
    - "Search for a Quartz scheduler UI and you land in half-abandoned community repos. Quartz itself ships no interface, leaving teams to query QRTZ_ tables by hand to figure out which jobs ran and which ones silently failed."
    - "JobRunr ships a real-time dashboard out of the box. Inspect enqueued, scheduled, succeeded, and failed jobs across every cluster node, read full exception stack traces, and requeue failed jobs with a single click."
  image_overlay: "Try live interactive demo"
  tabs:
    - id: "enqueued"
      label: "Real-Time Queue"
      path: "localhost:8000/dashboard/jobs?state=ENQUEUED"
      image: "/documentation/dashboard/jobs-overview.webp"
      alt: "JobRunr dashboard showing real-time enqueued and processing jobs"
      caption: "Track throughput and queue depth across every server instance in real time."
    - id: "failed"
      label: "Failed Jobs & Stack Trace"
      path: "localhost:8000/dashboard/jobs?state=FAILED"
      image: "/documentation/failed-job.webp"
      alt: "JobRunr dashboard showing a failed job stack trace and one-click retry"
      caption: "Automatic exponential back-off retries (10x by default) plus full stack traces and one-click requeue."
    - id: "recurring"
      label: "Recurring Cron Jobs"
      path: "localhost:8000/dashboard/recurring-jobs"
      image: "/documentation/dashboard/recurring-jobs.webp"
      alt: "JobRunr dashboard showing recurring cron schedules with trigger controls"
      caption: "Trigger, pause, or inspect any recurring cron schedule directly from your browser."
  tour_cta:
    label: "Walk through the live demo"
    url: "https://finance.demo.jobrunr.io/tour"
  secondary_cta:
    label: "Or start free in your app"
    url: "get-started/"

code_compare:
  title: "The same background job, written twice"
  text: "Quartz asks for a Job class, a JobDetail, a JobDataMap, and a Trigger. JobRunr serializes a standard Java 8 lambda and its arguments directly."
  mobile_expand_label: "Show Quartz boilerplate (24 lines)"
  mobile_collapse_label: "Hide Quartz boilerplate"
  left:
    label: "Quartz Scheduler (24 lines)"
    language: "java"
    code: |
      public class WelcomeMailJob implements Job {
          @Override
          public void execute(JobExecutionContext ctx)
                  throws JobExecutionException {
              String userId = ctx.getMergedJobDataMap()
                  .getString("userId");
              new MailService().sendWelcomeMail(userId);
          }
      }

      Scheduler scheduler =
          StdSchedulerFactory.getDefaultScheduler();

      JobDetail job = newJob(WelcomeMailJob.class)
          .withIdentity("welcome-mail", "mails")
          .storeDurably()
          .build();
      scheduler.addJob(job, true);

      JobDataMap data = new JobDataMap();
      data.put("userId", userId);

      scheduler.triggerJob(job.getKey(), data);
      scheduler.start();
  right:
    label: "JobRunr (1 line per pattern)"
    badge: "Spring, Quarkus & Micronaut ready"
    language: "java"
    code: |
      // Run immediately in the background
      BackgroundJob.enqueue(
          () -> mailService.sendWelcomeMail(userId));

      // Schedule for tomorrow
      BackgroundJob.schedule(now().plus(1, DAYS),
          () -> mailService.sendReminder(userId));

      // Run every morning at 08:00
      BackgroundJob.scheduleRecurrently("0 8 * * *",
          () -> reportService.generateDailyReport());
  footer: "Any existing class or Spring, Quarkus, or Micronaut bean works as a job. No interfaces to implement and no manual JobDataMap plumbing."

comparison:
  title: "JobRunr vs Quartz, feature by feature"
  text: "Quartz has two decades of history and still wins on built-in holiday calendars. Click or hover any underlined feature for architectural details."
  feature_col_label: "Capability"
  jobrunr_label: "JobRunr"
  competitor_label: "Quartz"
  rows:
    - feature: "Creating a job"
      jobrunr: "A Java 8 lambda or JobRequest"
      competitor: "Job class, JobDetail, JobDataMap & Trigger"
      tip: "JobRunr uses ASM bytecode analysis to serialize your method call and parameters cleanly as JSON, injecting Spring, Quarkus, or Micronaut beans at execution time."
    - feature: "Monitoring dashboard"
      jobrunr: "Built in, for every job and server"
      competitor: "None (third-party repos only)"
      tip: "Included in both JobRunr OSS and Pro. View enqueued, processing, succeeded, and failed jobs, inspect stack traces, and trigger or requeue jobs."
    - feature: "Automatic retries"
      jobrunr: "10 retries with exponential back-off"
      competitor: "Custom refire code you write yourself"
      tip: "Configurable per job via @Job(retries = N) or globally. Transient network or API hiccups recover without waking up on-call engineers."
    - feature: "Distributed clustering"
      jobrunr: "On by default, zero lock-table config"
      competitor: "Opt-in, bottlenecked by QRTZ_LOCKS"
      tip: "Spin up multiple pods on Kubernetes and JobRunr coordinates work automatically through optimistic locking or FOR UPDATE SKIP LOCKED."
    - feature: "Database footprint"
      jobrunr: "5 tables (SQL & MongoDB)"
      competitor: "11 rigid QRTZ_ tables"
      tip: "Supports PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, DB2, H2, SQLite, and MongoDB using your existing application DataSource."
    - feature: "Public benchmark throughput"
      jobrunr: "2,732 jobs / sec"
      competitor: "145 jobs / sec"
      tip: "Measured over 500,000 jobs on identical Hetzner hardware and Postgres 18 with matching thread and HikariCP connection pools."
    - feature: "JDK 21+ Virtual Threads"
      jobrunr: "Supported out of the box"
      competitor: "Platform thread pools"
      tip: "Automatically enabled on Java 21+ so I/O-bound background jobs scale with minimal memory overhead."
    - feature: "Framework starters"
      jobrunr: "Official Spring Boot, Quarkus & Micronaut"
      competitor: "Spring Boot starter"
      tip: "Listed directly on start.spring.io and code.quarkus.io with native GraalVM compilation support."
    - feature: "Business holiday calendars"
      jobrunr: "Cron + time zones (holiday rules in code)"
      competitor: "Holiday and fiscal calendars built in"
      win: false
      tip: "Quartz includes HolidayCalendar and AnnualCalendar classes out of the box. In JobRunr, holiday skip logic lives in standard Java guard clauses."
    - feature: "Open-source license"
      jobrunr: "LGPL 3.0, free for commercial software"
      competitor: "Apache 2.0, free"
      tip: "Linking JobRunr OSS as a Maven or Gradle library in proprietary commercial SaaS or enterprise applications is 100% free and does not require open-sourcing your code."
    - feature: "Enterprise queues & workflows"
      jobrunr: "JobRunr Pro: priority/dynamic queues, batches, chains, SSO & SLA"
      competitor: "No commercial edition or vendor SLA"
      tip: "Upgrade in place by swapping the Maven coordinates when you outgrow single-queue scheduling."
  footer_cta:
    prompt: "Start free on OSS or unlock queues & workflows with Pro"
    competitor_note: "Apache 2.0 · DIY UI, retries & ops"
    free_label: "Start for free"
    free_link: "get-started/"
    pro_label: "Start using JobRunr Pro"
    pro_link: "start-jobrunr-pro/"

migration:
  title: "Migrate one job at a time, with zero downtime"
  text: "JobRunr and Quartz share no database tables and no thread pools, so both run side by side in the same JVM. Move one job per sprint and drop Quartz when the last trigger retires."
  steps:
    - title: "Add the starter dependency"
      text: "Drop the JobRunr Spring Boot, Quarkus, or Micronaut starter into Maven or Gradle. JobRunr reuses your existing DataSource and stays out of Quartz's way."
    - title: "Convert one Job class"
      text: "Pick a single Quartz Job, replace its JobDetail and Trigger boilerplate with BackgroundJob.enqueue or @Recurring, and verify execution in the dashboard."
    - title: "Drop the 11 QRTZ_ tables"
      text: "Once your last Quartz trigger has moved over, remove the quartz dependency and drop the legacy QRTZ_ schema."
  ai_prompt:
    eyebrow: "AI-Assisted Migration · Official Skill + Docs MCP"
    title: "Migrate with our quartz-to-jobrunr agent skill and JobRunr Docs MCP"
    description: "Verified across 8 real Java, Kotlin, Spring Boot, and Quarkus migrations (including Apache Zeppelin). Copy the prompt into Claude Code, Cursor, Codex, or VS Code Copilot: your agent loads our 7-phase migration skill, checks every API against the live JobRunr Docs MCP, inventories your Quartz jobs, and pauses with a complete plan before changing code."
    button_label: "Copy AI migration prompt"
    copied_label: "Prompt copied!"
    copied_short: "Copied!"
    preview_label: "Preview the AI migration prompt"
    skill_cli:
      label: "1. Install the agent skill (optional)"
      copy_label: "Copy CLI"
      command: "npx skills add iNicholasBE/jobrunr-skills/migrations/quartz-to-jobrunr"
    docs_mcp:
      label: "2. Connect JobRunr Docs MCP"
      cursor_label: "Add to Cursor"
      vscode_label: "Add to VS Code"
      copy_label: "Copy CLI"
      command: "claude mcp add --transport http jobrunr-docs https://mcp.jobrunr.io/mcp"
    skill_link:
      label: "Browse quartz-to-jobrunr skill & 8 case studies on GitHub"
      url: "https://github.com/iNicholasBE/jobrunr-skills/tree/main/migrations/quartz-to-jobrunr"
    repo_link:
      label: "Working Quartz-to-JobRunr example repo"
      url: "https://github.com/jobrunr/quartz-to-jobrunr"
    prompt: |
      Migrate this repository from Quartz Scheduler to JobRunr using the official `quartz-to-jobrunr` skill and the `jobrunr-docs` MCP server.

      1. Connect to the JobRunr Docs MCP (`https://mcp.jobrunr.io/mcp`, HTTP transport, no credentials needed) to verify every API and configuration decision (`search_jobrunr_docs`, `fetch_jobrunr_doc`, `list_jobrunr_doc_sections`). If `jobrunr-docs` is not yet registered in your MCP tools, register it first (for example: `claude mcp add --transport http jobrunr-docs https://mcp.jobrunr.io/mcp`) or ask me to enable it.
      2. Load the official `quartz-to-jobrunr` skill before touching any code:
         - If installed locally (`.claude/skills/quartz-to-jobrunr/SKILL.md` or `.agents/skills/quartz-to-jobrunr/SKILL.md`), read `SKILL.md` and its `reference/` files from disk.
         - Otherwise fetch `https://raw.githubusercontent.com/iNicholasBE/jobrunr-skills/main/migrations/quartz-to-jobrunr/SKILL.md`.
         - Whenever `SKILL.md` points you to a `reference/*.md` file (always `reference/pro.md` after the inventory and `reference/job-design.md` before Phase 3, plus `reference/cron.md` and any matching stack, filter, dynamic-schedule, test, or `case-*.md` file), read it locally or fetch `https://raw.githubusercontent.com/iNicholasBE/jobrunr-skills/main/migrations/quartz-to-jobrunr/reference/<filename>`.
      3. Look up the current JobRunr release from `https://api.jobrunr.io/api/version/jobrunr/latest` (never hardcode versions).
      4. Follow the skill phases strictly in order: run Phase 0 (baseline build, JDK check, license check, tests) and Phase 1 (complete Quartz inventory across Java/Kotlin sources, properties/YAML, Maven/Gradle, and `QRTZ_` SQL/Flyway/Liquibase migrations), then STOP at Phase 1b (the single plan check-in message) and wait for my confirmation before rewriting code.

choose:
  left:
    title: "Keep Quartz when"
    items:
      - "You maintain a frozen legacy system in low-change mode where touching working infrastructure carries no upside."
      - "You rely heavily on years of custom Quartz `TriggerListener` plugins or built-in fiscal holiday calendars."
  right:
    title: "Move to JobRunr when"
    items:
      - "You want instant visibility into enqueued, slow, and failed jobs without building an internal admin UI."
      - "Database lock contention on `QRTZ_LOCKS` slows down your cluster or limits throughput."
      - "You deploy multiple pods on Kubernetes and want zero-configuration distributed coordination."
      - "Your team needs priority queues, atomic batches, job chains, rate limiting, or commercial support."

pricing:
  title: "Transparent cost on both sides"
  text: "Start free forever on open source, or move to JobRunr Pro when production scale demands advanced queues and workflows."
  competitor_card:
    title: "Quartz Scheduler"
    price_tag: "€0 license · DIY engineering cost"
    text: "Free under Apache 2.0. You build and maintain everything around it yourself: monitoring UI, retry back-off logic, dead-letter requeue tooling, cluster lock tuning, and alerting."
  jobrunr_card:
    title: "JobRunr OSS & JobRunr Pro"
    tiers:
      - "OSS: €0 forever (LGPL 3.0)"
      - "Pro: €850/mo or €9,000/yr"
      - "Startups (<10p): €1,200/yr"
    text: "JobRunr OSS is free forever, including commercial production use. JobRunr Pro is priced per production cluster (dev, test, and staging are free) and adds priority and dynamic queues, workflows, batches, multi-cluster dashboards, SSO, and priority support."
    cta_pro:
      label: "Start using JobRunr Pro"
      url: "start-jobrunr-pro/"
    cta_free:
      label: "Start free with OSS"
      url: "get-started/"
    link:
      label: "Compare full OSS & Pro plans"
      url: "pricing/"

benchmark:
  title: "Where the 18x throughput difference comes from"
  paragraphs:
    - "We enqueued 500,000 jobs on the same dedicated Hetzner server and Postgres 18 database, once with Quartz and once with JobRunr Pro, using identical thread pools and HikariCP connection pools. Quartz processed 145 jobs per second. JobRunr Pro processed 2,732."
    - "Quartz coordinates cluster nodes via pessimistic row locks on a separate `QRTZ_LOCKS` table, adding extra database round trips on every trigger fire (a bottleneck documented at scale by eBay engineering). JobRunr acquires work inside the fetch query itself via `FOR UPDATE SKIP LOCKED`, keeping your database focused on your application."
    - "Fairness note: this benchmark uses lightweight no-op jobs to isolate pure scheduler and database coordination overhead. When individual jobs run for several seconds, your business logic dominates wall-clock time, though Quartz's extra lock-table round trips remain on every execution."
  fairness_label: "Read benchmark fairness & workload notes"
  bars:
    - label: "JobRunr Pro"
      value: "2,732"
      unit: "jobs / sec"
      percent: 100
      highlight: true
    - label: "Quartz Scheduler"
      value: "145"
      unit: "jobs / sec"
      percent: 6
      highlight: false
  hardware_note: "500,000 jobs · Dedicated Hetzner server · PostgreSQL 18 · Identical thread & connection pools"
  github_link:
    label: "Inspect & run the benchmark repository on GitHub"
    url: "https://github.com/jobrunr/jobrunr-performance-test"

accordion:
  subtitle: "FAQ"
  title: "Questions Quartz teams ask before switching"
  description: "Direct technical and licensing answers, without a sales filter."
  list:
    - title: "Can JobRunr and Quartz run side by side in the same application?"
      description: "Yes. JobRunr uses its own 5 tables and its own worker threads, sharing zero state with Quartz's 11 `QRTZ_` tables. Most teams add JobRunr alongside Quartz in one afternoon, route new jobs to JobRunr, and migrate existing Quartz jobs gradually."
    - title: "Is JobRunr OSS genuinely free for commercial production applications?"
      description: "Yes. JobRunr OSS is licensed under LGPL 3.0, which explicitly permits linking and running the unmodified Maven or Gradle library inside commercial, closed-source enterprise software at zero cost. [JobRunr Pro](/en/pro/) is our commercial edition for teams that need priority queues, workflows, batches, SSO, or an enterprise SLA."
    - title: "How does JobRunr compare to ShedLock, Spring @Scheduled, or db-scheduler?"
      description: "Spring `@Scheduled` plus ShedLock only prevents duplicate cron execution across nodes: it offers no persistent fire-and-forget job queue, no automatic exponential retries, no dead-letter inspection, and no dashboard. `db-scheduler` is lightweight for basic SQL polling, whereas JobRunr gives you lambda-based job serialization, a built-in real-time dashboard out of the box, JDK 21 virtual threads, and an enterprise upgrade path to Pro queues and workflows."
    - title: "Do I need Redis, RabbitMQ, or Kafka to run JobRunr?"
      description: "No. Just like Quartz, your existing SQL database (PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, DB2) or MongoDB is the only infrastructure JobRunr needs. There is no extra message broker to deploy, patch, or pay for."
    - title: "Does JobRunr integrate with Spring Boot, Quarkus, and Micronaut?"
      description: "Yes. JobRunr maintains official starters for Spring Boot, Quarkus, and Micronaut, including native GraalVM support. You can inject any `@Service` or `@ApplicationScoped` bean directly inside your scheduled lambdas."
    - title: "What happens when a background job throws an exception?"
      description: "JobRunr catches the failure, logs the exact stack trace to the dashboard, and automatically retries the job up to 10 times using an exponential back-off policy. If all retries fail, you can fix the bug and requeue failed jobs in one click from the UI."
    - title: "What counts as a production cluster in JobRunr Pro pricing?"
      description: "JobRunr Pro is €850/month or €9,000/year per production cluster (and €1,200/year for eligible startups under 10 people). One production cluster covers unlimited microservices and worker pods connected to a single JobRunr database in production. Development, CI, and staging environments are completely free. Full details are on our [pricing page](/en/pricing/)."

closing_cta:
  title: "Ready to replace Quartz without a big-bang rewrite?"
  subtitle: "Run your first JobRunr job alongside Quartz today. Stay on free open source forever, or start using JobRunr Pro with priority queues, workflows, and direct engineering support."
  cta_primary:
    label: "Start for free"
    link: "get-started/"
  cta_pro:
    label: "Start using JobRunr Pro"
    link: "start-jobrunr-pro/"
  tour_link:
    label: "Or explore 21 hands-on scenarios in our browser tour, no install required"
    url: "https://finance.demo.jobrunr.io/tour"
---
