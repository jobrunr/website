---
meta_title: "JobRunr vs Quartz Scheduler | Alternativa moderna para Java con UI integrada"
title: "La alternativa a Quartz para equipos Java modernos"
description: "¿Buscas una alternativa a Quartz Scheduler o una UI para Quartz? Compara JobRunr y Quartz punto por punto con benchmark real de 500k jobs, dashboard integrado, migración gradual y precios claros."

minimal_nav: true
hide_header_bg: false

nav_anchors:
  - label: "Dashboard"
    href: "#dashboard"
  - label: "Código"
    href: "#code"
  - label: "Comparativa"
    href: "#comparison"
  - label: "Migración"
    href: "#migration"
  - label: "Precios"
    href: "#pricing"
  - label: "FAQ"
    href: "#faq"

sticky_bar:
  text: "Reemplaza Quartz job a job usando tu base de datos SQL actual."
  share_label: "Enviar guía"
  cta_pro:
    label: "Empieza a usar JobRunr Pro"
    link: "start-jobrunr-pro/"
  cta_free:
    label: "Empieza gratis"
    link: "get-started/"

hero:
  badge: "Alternativa a Quartz Scheduler para Java"
  title: "Reemplaza Quartz con 1 línea de Java. Conserva tu base de datos."
  subtitle: "Ejecuta jobs fire-and-forget, diferidos y cron sobre la base de datos SQL que ya tienes, con dashboard integrado, reintentos automáticos y migración en paralelo."
  cta_primary:
    label: "Empieza gratis"
    link: "get-started/"
  cta_secondary:
    label: "Ver dashboard y código ↓"
    link: "#dashboard"
  note: "Gratis para siempre bajo LGPL 3.0."
  pro_fast_lane:
    prefix: "¿Necesitas colas o workflows?"
    label: "Empieza a usar JobRunr Pro"
    link: "start-jobrunr-pro/"
  mobile_share_label: "¿Desde el móvil? Envíate esta guía de migración al email del trabajo"
  preview:
    aria_label: "Vista previa de código y dashboard de JobRunr"
    code_tab_label: "Código: 24 líneas → 1 lambda"
    ui_tab_label: "Dashboard integrado"
    stack_badge: "Spring · Quarkus · Micronaut"
    competitor_summary:
      label: "Quartz Scheduler"
      badge: "24 líneas + 11 tablas QRTZ_"
      code_hint: "implements Job + JobDetail + JobDataMap + Trigger + StdSchedulerFactory"
    jobrunr_label: "JobRunr"
    jobrunr_badge: "1 línea + 5 tablas"
    jobrunr_code: |
      // Fire-and-forget o cron sobre tu base de datos SQL actual
      BackgroundJob.enqueue(() -> mailService.sendWelcome(userId));
      BackgroundJob.scheduleRecurrently("0 8 * * *",
          () -> reportService.sendDailySummary());
    maven:
      coordinate: "org.jobrunr:jobrunr-spring-boot-3-starter:9.0.3"
      button_label: "Copiar Maven"
      copied_label: "¡Copiado!"
      snippet: |
        <dependency>
          <groupId>org.jobrunr</groupId>
          <artifactId>jobrunr-spring-boot-3-starter</artifactId>
          <version>9.0.3</version>
        </dependency>
    ui_image: "/documentation/dashboard/jobs-overview.webp"
    ui_image_alt: "Dashboard integrado de JobRunr mostrando la ejecución de jobs en tiempo real"
    tour_url: "https://finance.demo.jobrunr.io/tour"
    tour_cta_label: "Probar demo interactiva"
    ui_caption: "Incluido de serie en JobRunr OSS y JobRunr Pro. Haz clic para abrir el tour interactivo."
  intents:
    alternative:
      badge: "Alternativa moderna a Quartz Scheduler"
      title: "La alternativa a Quartz para equipos Java modernos"
      subtitle: "Ejecuta jobs fire-and-forget, diferidos y cron sobre la base de datos SQL que ya tienes. Obtienes un dashboard en tiempo real integrado, reintentos automáticos y 18x más rendimiento."
      default_tab: "code"
    ui:
      badge: "UI y monitorización para Quartz Scheduler"
      title: "¿Buscas una UI para Quartz Scheduler? JobRunr incluye el dashboard de serie."
      subtitle: "Deja de consultar tablas QRTZ_ a mano. JobRunr te ofrece monitorización en tiempo real, stack traces completos y reencolado en un clic."
      default_tab: "ui"
    migration:
      badge: "Migración desde Quartz sin paradas"
      title: "Migra desde Quartz Scheduler job a job."
      subtitle: "JobRunr y Quartz no comparten tablas ni threads, así que ambos se ejecutan en paralelo en la misma aplicación mientras reemplazas clases Job por lambdas."
      default_tab: "code"
    vs:
      badge: "JobRunr vs Quartz Scheduler"
      title: "JobRunr vs Quartz: 18x más rendimiento, 1 línea de código y UI integrada."
      subtitle: "Compara JobRunr y Quartz sobre la misma base de datos Postgres: funcionalidades, arquitectura sin bloqueos, migración y precios reales."
      default_tab: "code"

proof:
  quote: "Decathlon procesa 50 millones de escaneos al día con JobRunr."
  detail: "Más de 1.000.000 de descargas mensuales en banca, salud y retail."

stats_link_label: "Ver el benchmark ↓"
stats:
  - value: "18x"
    text: "más jobs por segundo que Quartz en nuestro benchmark público sobre la misma base de datos Postgres"
    url: "#benchmark"
  - value: "5 tablas"
    text: "es todo lo que JobRunr añade a tu base de datos SQL, mientras que Quartz crea 11 tablas QRTZ_"
  - value: "1 dashboard"
    text: "integrado en JobRunr para cada job y servidor, mientras que Quartz no incluye ninguna UI"

dashboard:
  title: "¿Buscas una UI para Quartz Scheduler? JobRunr la trae de serie."
  paragraphs:
    - "Busca una UI para Quartz Scheduler y acabarás en proyectos de la comunidad abandonados. Quartz no incluye ninguna interfaz, obligando a los equipos a consultar las tablas QRTZ_ a mano para saber qué jobs fallaron."
    - "JobRunr incorpora un dashboard en tiempo real desde el primer minuto. Inspecciona cada job encolado, planificado, completado o fallido, revisa el stack trace completo y vuelve a encolar fallos con un clic."
  image_overlay: "Probar demo interactiva"
  tabs:
    - id: "enqueued"
      label: "Cola en tiempo real"
      path: "localhost:8000/dashboard/jobs?state=ENQUEUED"
      image: "/documentation/dashboard/jobs-overview.webp"
      alt: "Dashboard de JobRunr mostrando jobs encolados en tiempo real"
      caption: "Supervisa el rendimiento y las colas en cada instancia del clúster en tiempo real."
    - id: "failed"
      label: "Fallos y Stack Trace"
      path: "localhost:8000/dashboard/jobs?state=FAILED"
      image: "/documentation/failed-job.webp"
      alt: "Dashboard de JobRunr mostrando el stack trace de un job fallido"
      caption: "10 reintentos automáticos con backoff exponencial, stack trace completo y reencolado en un clic."
    - id: "recurring"
      label: "Jobs Cron Recurrentes"
      path: "localhost:8000/dashboard/recurring-jobs"
      image: "/documentation/dashboard/recurring-jobs.webp"
      alt: "Dashboard de JobRunr mostrando jobs recurrentes cron"
      caption: "Lanza, pausa o inspecciona cualquier tarea cron directamente desde el navegador."
  tour_cta:
    label: "Recorre la demo en vivo"
    url: "https://finance.demo.jobrunr.io/tour"
  secondary_cta:
    label: "O empieza gratis en tu app"
    url: "get-started/"

code_compare:
  title: "El mismo job en segundo plano, escrito dos veces"
  text: "Quartz exige una clase Job, un JobDetail, un JobDataMap y un Trigger. JobRunr serializa directamente una lambda estándar de Java 8 y sus argumentos."
  mobile_expand_label: "Mostrar código Quartz (24 líneas)"
  mobile_collapse_label: "Ocultar código Quartz"
  left:
    label: "Quartz Scheduler (24 líneas)"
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
    label: "JobRunr (1 línea por patrón)"
    badge: "Listo para Spring, Quarkus y Micronaut"
    language: "java"
    code: |
      // Ejecútalo ahora en segundo plano
      BackgroundJob.enqueue(
          () -> mailService.sendWelcomeMail(userId));

      // Prográmalo para mañana
      BackgroundJob.schedule(now().plus(1, DAYS),
          () -> mailService.sendReminder(userId));

      // Ejecútalo cada mañana a las 08:00
      BackgroundJob.scheduleRecurrently("0 8 * * *",
          () -> reportService.generateDailyReport());
  footer: "Cualquier clase existente o bean de Spring, Quarkus o Micronaut funciona como job. Sin interfaces que implementar ni JobDataMap manuales."

comparison:
  title: "JobRunr vs Quartz, funcionalidad por funcionalidad"
  text: "Quartz cuenta con dos décadas de historia y sigue ganando en calendarios festivos integrados. Haz clic o pasa el cursor sobre cualquier fila subrayada para ver el detalle técnico."
  feature_col_label: "Funcionalidad"
  jobrunr_label: "JobRunr"
  competitor_label: "Quartz"
  rows:
    - feature: "Crear un job"
      jobrunr: "Una lambda de Java 8 o JobRequest"
      competitor: "Clase Job, JobDetail, JobDataMap y Trigger"
      tip: "JobRunr analiza el bytecode con ASM para serializar la llamada y sus argumentos como JSON, inyectando tus beans de Spring, Quarkus o Micronaut al ejecutar."
    - feature: "Dashboard de monitorización"
      jobrunr: "Integrado, para cada job y servidor"
      competitor: "Ninguno (solo repositorios comunitarios)"
      tip: "Incluido tanto en JobRunr OSS como en Pro. Visualiza jobs encolados, en curso, completados y fallidos, con stack traces y reencolado en un clic."
    - feature: "Reintentos automáticos"
      jobrunr: "10 reintentos con backoff exponencial"
      competitor: "Lógica manual que programas tú"
      tip: "Configurable por job mediante @Job(retries = N) o de forma global."
    - feature: "Clustering distribuido"
      jobrunr: "Activado por defecto, sin tabla de bloqueos"
      competitor: "Opcional, limitado por QRTZ_LOCKS"
      tip: "Despliega múltiples réplicas en Kubernetes y JobRunr coordina la carga automáticamente con bloqueo optimista o FOR UPDATE SKIP LOCKED."
    - feature: "Tablas en base de datos"
      jobrunr: "5 tablas (SQL y MongoDB)"
      competitor: "11 tablas rígidas QRTZ_"
      tip: "Soporta PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, DB2, H2, SQLite y MongoDB reutilizando tu DataSource actual."
    - feature: "Rendimiento en benchmark público"
      jobrunr: "2.732 jobs / seg"
      competitor: "145 jobs / seg"
      tip: "Medido sobre 500.000 jobs en el mismo servidor Hetzner y Postgres 18 con idénticos pools de hilos y conexiones."
    - feature: "Virtual Threads en JDK 21+"
      jobrunr: "Soportados de serie"
      competitor: "Pools de platform threads"
      tip: "Se activan automáticamente en Java 21+ para escalar tareas intensivas en I/O con mínimo consumo de memoria."
    - feature: "Integraciones con frameworks"
      jobrunr: "Starters oficiales para Spring Boot, Quarkus y Micronaut"
      competitor: "Starter de Spring Boot"
      tip: "Disponible en start.spring.io y code.quarkus.io con soporte para compilación nativa GraalVM."
    - feature: "Calendarios laborales"
      jobrunr: "Cron con zonas horarias (festivos en código)"
      competitor: "Calendarios festivos y fiscales integrados"
      win: false
      tip: "Quartz incluye HolidayCalendar de serie. En JobRunr las reglas de días festivos se expresan directamente en código Java."
    - feature: "Licencia open source"
      jobrunr: "LGPL 3.0, gratis para uso comercial"
      competitor: "Apache 2.0, gratis"
      tip: "Enlazar JobRunr OSS como librería Maven o Gradle en software comercial propietario es 100% gratuito."
    - feature: "Colas empresariales y workflows"
      jobrunr: "JobRunr Pro: colas prioritarias/dinámicas, batches, SSO y SLA"
      competitor: "Sin edición comercial ni contrato de soporte"
      tip: "Actualiza sin reescribir código cambiando únicamente la dependencia Maven."
  footer_cta:
    prompt: "Empieza gratis con OSS o desbloquea colas y workflows con Pro"
    competitor_note: "Apache 2.0 · UI, reintentos y operación propios"
    free_label: "Empieza gratis"
    free_link: "get-started/"
    pro_label: "Empieza a usar JobRunr Pro"
    pro_link: "start-jobrunr-pro/"

migration:
  title: "Migra job a job, sin paradas en producción"
  text: "JobRunr y Quartz no comparten tablas ni pools de hilos, por lo que ambos conviven sin conflicto en la misma JVM. Traslada unos pocos jobs por sprint y retira Quartz al final."
  steps:
    - title: "Añade el starter"
      text: "Añade el starter de JobRunr para Spring Boot, Quarkus o Micronaut en Maven o Gradle. JobRunr reutiliza tu DataSource sin tocar Quartz."
    - title: "Convierte una clase Job"
      text: "Elige un Job de Quartz, sustituye su JobDetail y Trigger por BackgroundJob.enqueue o @Recurring, y verifícalo en el dashboard."
    - title: "Elimina las 11 tablas QRTZ_"
      text: "Cuando el último trigger haya migrado, retira la dependencia de Quartz y borra el esquema legado QRTZ_."
  ai_prompt:
    eyebrow: "Migración con IA · Skill oficial + Docs MCP"
    title: "Migra con nuestra skill quartz-to-jobrunr y el MCP de documentación de JobRunr"
    description: "Validada en 8 migraciones reales de proyectos Java, Kotlin, Spring Boot y Quarkus (incluido Apache Zeppelin). Copia el prompt en Claude Code, Cursor, Codex o VS Code Copilot: tu agente carga nuestra skill de 7 fases, consulta la API actual en el MCP de JobRunr, inventaría tus jobs de Quartz y te presenta el plan completo antes de tocar código."
    button_label: "Copiar prompt de migración IA"
    copied_label: "¡Prompt copiado!"
    copied_short: "¡Copiado!"
    preview_label: "Ver el prompt de migración IA"
    skill_cli:
      label: "1. Instala la skill de migración (opcional)"
      copy_label: "Copiar CLI"
      command: "npx skills add iNicholasBE/jobrunr-skills/migrations/quartz-to-jobrunr"
    docs_mcp:
      label: "2. Conecta el MCP de JobRunr Docs"
      cursor_label: "Añadir a Cursor"
      vscode_label: "Añadir a VS Code"
      copy_label: "Copiar CLI"
      command: "claude mcp add --transport http jobrunr-docs https://mcp.jobrunr.io/mcp"
    skill_link:
      label: "Ver la skill quartz-to-jobrunr y los 8 casos reales en GitHub"
      url: "https://github.com/iNicholasBE/jobrunr-skills/tree/main/migrations/quartz-to-jobrunr"
    repo_link:
      label: "Ejemplo funcional Quartz-a-JobRunr"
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
    title: "Quédate con Quartz cuando"
    items:
      - "Mantienes un sistema legacy congelado donde apenas hay cambios y tocar infraestructura no aporta valor."
      - "Dependes intensivamente de plugins propios sobre `TriggerListener` o de sus calendarios fiscales integrados."
  right:
    title: "Pásate a JobRunr cuando"
    items:
      - "Quieres visibilidad inmediata sobre jobs encolados, lentos y fallidos sin construir una UI interna."
      - "La contención de bloqueos en `QRTZ_LOCKS` frena tu base de datos o limita el rendimiento."
      - "Despliegas múltiples pods en Kubernetes y buscas coordinación distribuida sin configuración."
      - "Tu equipo necesita colas de prioridad, batches atómicos, encadenamiento de jobs o soporte comercial."

pricing:
  title: "Coste transparente en ambos lados"
  text: "Empieza gratis para siempre con open source o da el salto a JobRunr Pro cuando necesites colas avanzadas y workflows en producción."
  competitor_card:
    title: "Quartz Scheduler"
    price_tag: "0 € licencia · Coste de ingeniería interno"
    text: "Gratis bajo Apache 2.0. Todo lo que lo rodea lo construyes y mantienes tú: UI de monitorización, reintentos con backoff, herramientas de reencolado, ajuste de bloqueos y alertas."
  jobrunr_card:
    title: "JobRunr OSS y JobRunr Pro"
    tiers:
      - "OSS: 0 € para siempre (LGPL 3.0)"
      - "Pro: 850 €/mes o 9.000 €/año"
      - "Startups (<10p): 1.200 €/año"
    text: "JobRunr OSS es gratis para siempre, incluido el uso comercial en producción. JobRunr Pro se licencia por clúster de producción (desarrollo, test y staging son gratis) y añade colas prioritarias y dinámicas, workflows, batches, dashboard multiclúster, SSO y soporte prioritario."
    cta_pro:
      label: "Empieza a usar JobRunr Pro"
      url: "start-jobrunr-pro/"
    cta_free:
      label: "Empieza gratis con OSS"
      url: "get-started/"
    link:
      label: "Comparar planes OSS y Pro al completo"
      url: "pricing/"

benchmark:
  title: "De dónde sale la diferencia de rendimiento de 18x"
  paragraphs:
    - "Encolamos 500.000 jobs en el mismo servidor dedicado de Hetzner y la misma base de datos Postgres 18, una vez con Quartz y otra con JobRunr Pro, con idénticos pools de hilos y conexiones HikariCP. Quartz procesó 145 jobs por segundo. JobRunr Pro procesó 2.732."
    - "Quartz coordina los nodos del clúster mediante bloqueos de fila pesimistas sobre una tabla separada `QRTZ_LOCKS`, añadiendo viajes extra a la base de datos en cada ejecución (un cuello de botella documentado a gran escala por el equipo de ingeniería de eBay). JobRunr toma el bloqueo en la propia consulta de lectura con `FOR UPDATE SKIP LOCKED`."
    - "Nota de equidad: este benchmark emplea jobs ligeros para aislar la sobrecarga pura del scheduler y la base de datos. Si cada job tarda varios segundos, tu lógica de negocio dominará el tiempo total, aunque las consultas extra de bloqueo de Quartz siguen presentes en cada ejecución."
  fairness_label: "Leer notas de equidad y metodología del benchmark"
  bars:
    - label: "JobRunr Pro"
      value: "2.732"
      unit: "jobs / seg"
      percent: 100
      highlight: true
    - label: "Quartz Scheduler"
      value: "145"
      unit: "jobs / seg"
      percent: 6
      highlight: false
  hardware_note: "500.000 jobs · Servidor dedicado Hetzner · PostgreSQL 18 · Pools de hilos y conexiones idénticos"
  github_link:
    label: "Revisar y ejecutar el repositorio del benchmark en GitHub"
    url: "https://github.com/jobrunr/jobrunr-performance-test"

accordion:
  subtitle: "FAQ"
  title: "Preguntas habituales antes de migrar desde Quartz"
  description: "Respuestas técnicas y de licencia directas, sin rodeos comerciales."
  list:
    - title: "¿Pueden JobRunr y Quartz ejecutarse en paralelo en la misma aplicación?"
      description: "Sí. JobRunr utiliza sus propias 5 tablas y sus propios hilos de trabajo, sin compartir estado con las 11 tablas `QRTZ_` de Quartz. La mayoría de los equipos añaden JobRunr junto a Quartz en una tarde y migran sus jobs gradualmente."
    - title: "¿JobRunr OSS es realmente gratis para aplicaciones comerciales en producción?"
      description: "Sí. JobRunr OSS se publica bajo licencia LGPL 3.0, que permite enlazar y ejecutar la librería Maven o Gradle sin modificar dentro de software empresarial propietario sin coste alguno. [JobRunr Pro](/es/pro/) es la edición comercial para equipos que necesitan colas de prioridad, workflows, batches, SSO o SLA empresarial."
    - title: "¿Cómo se compara JobRunr con ShedLock, Spring @Scheduled o db-scheduler?"
      description: "Spring `@Scheduled` con ShedLock solo evita que un cron se ejecute dos veces a la vez, pero no ofrece cola persistente fire-and-forget, reintentos exponenciales ni dashboard. `db-scheduler` cubre polling SQL básico, mientras que JobRunr aporta serialización de lambdas, dashboard en tiempo real de serie, virtual threads en JDK 21 y evolución directa a JobRunr Pro."
    - title: "¿Necesito Redis, RabbitMQ o Kafka para usar JobRunr?"
      description: "No. Igual que Quartz, tu base de datos SQL actual (PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, DB2) o MongoDB es la única infraestructura necesaria."
    - title: "¿Funciona JobRunr con Spring Boot, Quarkus y Micronaut?"
      description: "Sí. Mantenemos starters oficiales para Spring Boot, Quarkus y Micronaut con soporte nativo para GraalVM, inyectando tus beans directamente en las lambdas programadas."
    - title: "¿Qué ocurre cuando un job lanza una excepción?"
      description: "JobRunr registra el stack trace completo en el dashboard y reintenta el job automáticamente hasta 10 veces con backoff exponencial. Si persiste el fallo, puedes reencolarlo con un clic tras corregir el problema."
    - title: "¿Qué cuenta como un clúster de producción en el precio de JobRunr Pro?"
      description: "JobRunr Pro cuesta 850 €/mes o 9.000 €/año por clúster de producción (y 1.200 €/año para startups elegibles de menos de 10 personas). Un clúster cubre ilimitados microservicios conectados a una misma base de datos de JobRunr en producción. Desarrollo, CI y staging son gratis. Más detalles en la [página de precios](/es/pricing/)."

closing_cta:
  title: "¿Listo para dejar atrás Quartz sin reescribir todo de golpe?"
  subtitle: "Ejecuta hoy tu primer job con JobRunr en paralelo con Quartz. Quédate gratis para siempre en open source o empieza a usar JobRunr Pro con colas prioritarias, workflows y soporte directo."
  cta_primary:
    label: "Empieza gratis"
    link: "get-started/"
  cta_pro:
    label: "Empieza a usar JobRunr Pro"
    link: "start-jobrunr-pro/"
  tour_link:
    label: "O recorre 21 escenarios reales en nuestro tour interactivo, sin instalar nada"
    url: "https://finance.demo.jobrunr.io/tour"
---
