---
title: "Self-hosted workflow automation in Java: why ByteChef + JobRunr needs nothing more than PostgreSQL"
description: "Self-hosting workflow automation usually pulls in Redis, message brokers, or cloud-only schedulers. ByteChef moved from Quartz-only to adding JobRunr OSS in less than a week, letting your entire Java automation stack run on PostgreSQL alone."
keywords: ["self hosted workflow automation java", "bytechef postgres jobrunr", "open source zapier alternative java", "n8n java alternative", "quartz to jobrunr migration", "durable jobs postgres"]
images:
  - /blog/bytechef-jobrunr-postgres-automation.webp
image: /blog/bytechef-jobrunr-postgres-automation.webp
date: 2026-12-12T10:00:00+01:00
lastmod: 2026-12-17T10:00:00+01:00
author: "Nicholas D'hondt"
slug: "self-hosted-workflow-automation-java-bytechef-jobrunr"
tags:
  - blog
  - bytechef
  - open-source
  - postgresql
  - quartz
  - java
---

If your engineering team runs on Java and Spring Boot, picking a self-hosted workflow automation platform can feel oddly frustrating.

SaaS tools like Zapier and Make get expensive fast and keep sensitive business payloads outside your network. Popular self-hosted alternatives often bring a Node.js runtime your backend team does not maintain, plus Redis for queues, a separate worker tier, or cloud-specific schedulers like AWS EventBridge that tie your deployment to one vendor.

[ByteChef](https://github.com/bytechefhq/bytechef) takes a different path: it is an open-source workflow automation and embedded integration platform written in Java 25 and Spring Boot 4.1. And with [JobRunr OSS](https://www.jobrunr.io/) now merged into ByteChef `master` as a scheduler provider, you can run self-hosted scheduled workflows, polling triggers, wait timers, webhook renewals, and OAuth2 token refreshes on **nothing more than your existing PostgreSQL database**.

No Redis. No RabbitMQ. No AWS EventBridge lock-in. Just Java, PostgreSQL, and durable jobs that survive every restart and deploy.

## From Quartz-only to running on JobRunr in less than a week

Like a lot of mature Java platforms, ByteChef originally built its self-hosted scheduler on Quartz (with AWS EventBridge handling ByteChef Cloud). That worked, until self-hosted operators wanted better visibility into scheduled triggers, cleaner Daylight Saving Time handling, and a modern Java scheduler without having to query `QRTZ_*` tables by hand.

Because ByteChef already kept its scheduling logic behind clean interfaces (`TriggerScheduler` and `ConnectionRefreshScheduler`), moving to JobRunr did not require a risky rewrite. After a quick call with ByteChef founders Ivica Čardić and Igor Beslic, we implemented an isolated `platform-scheduler-jobrunr` module on JobRunr OSS 9, complete with Quartz cron translation, PostgreSQL Testcontainers integration tests, and Daylight Saving Time coverage.

**In less than a week**, the ByteChef team reviewed it, refined a few edge cases, and merged it straight into `master` (issue [#7921](https://github.com/bytechefhq/bytechef/issues/7921)). Quartz stays untouched as the default for existing installations, and anyone who wants to run ByteChef on JobRunr can opt in with a single environment variable (`BYTECHEF_SCHEDULER_PROVIDER=JOBRUNR`).

## Why "just PostgreSQL" matters in self-hosted automation

Every extra moving piece in a self-hosted stack is another service to monitor, back up, upgrade, and debug at 2 AM. When ByteChef runs on JobRunr:

- **Single database of record**: Your workflow definitions, execution history, and every scheduled JobRunr job live side by side in PostgreSQL (`jobrunr_*` tables created and migrated automatically on first start). One backup captures everything.
- **Same setup on your laptop, on-prem, and in the cloud**: You do not need AWS EventBridge to get reliable cloud-style scheduled execution, and you do not have to run a different scheduler locally than you run in production.
- **Built-in operational visibility**: Turn on `BYTECHEF_SCHEDULER_JOBRUNR_DASHBOARD_ENABLED=true` and you get a real-time web UI on port `8000` showing every recurring trigger, pending wait step, upcoming OAuth2 token refresh, retry attempt, and active coordinator node.
- **Automatic retries where they belong**: If a third-party API hiccups during an OAuth2 token refresh, dynamic webhook renewal, or workflow resume deadline, JobRunr retries automatically up to 10 times with exponential backoff instead of silently dropping the task.
- **No silent Daylight Saving Time skips**: On a spring-forward morning when a local time like `02:30` does not exist, Quartz skips that day's run completely. JobRunr shifts the daily trigger one hour later so your workflow still fires that morning.

## Quartz vs JobRunr under load

Before ByteChef merged the provider, we ran the same workflows on both schedulers on AWS: ByteChef on a `c7g.4xlarge`, PostgreSQL 16 on a `c7g.2xlarge`, and a fresh database for every run. Every workflow was scheduled for every minute, and we measured how long after that minute ByteChef recorded each trigger.

<figure>
{{< svg "assets/blog/bytechef-quartz-vs-jobrunr-lateness.svg" >}}
<figcaption>Trigger lateness over three minutes per run. Neither scheduler missed or doubled a run at these volumes.</figcaption>
</figure>

With 2,000 workflows due every minute, the median start was 10.2 seconds late on Quartz and 3.4 seconds late on JobRunr with a 5-second poll interval. At 5,000 workflows it was 26.3 against 10.9 seconds. JobRunr was also ahead with its default 15-second poll.

Quartz has its own wins. With only three everyday workflows running, its median delay was about 15 milliseconds, while JobRunr took 4 to 5 seconds because it waits for its next poll. Enabling 10,000 schedules in bulk was also faster on Quartz: about 1 minute against 2 minutes and 40 seconds. If you run a handful of schedules that must start on the exact second, Quartz is the better fit.

These volumes are a stress test, far above the 100 recurring jobs we recommend as a maximum for JobRunr OSS.

## Watch the walkthrough: setting up and debugging ByteChef with JobRunr

In this walkthrough, I spin up ByteChef with PostgreSQL and `BYTECHEF_SCHEDULER_PROVIDER=JOBRUNR` using Docker Compose, build a 5-minute scheduled workflow from scratch (fetching Bluesky mentions of JobRunr, summarizing them with OpenAI, and posting the digest to Google Chat), and inspect and trigger the recurring job live in the JobRunr Dashboard on port `8000`.

<iframe width="100%" height="400" src="https://www.youtube.com/embed/Xjo4Z8QW8S0" title="Self-Hosted Java Workflows with ByteChef + JobRunr (Full Docker Setup)" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

## Running ByteChef + JobRunr in five minutes with Docker Compose

Once ByteChef tags its next release (or using an image built from `master`), spinning up the entire stack takes one `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: bytechef
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: change-me
    volumes:
      - bytechef_db:/var/lib/postgresql/data

  bytechef:
    image: docker.bytechef.io/bytechef/bytechef:latest
    depends_on:
      - postgres
    ports:
      - "8080:8080"
      - "8000:8000"
    environment:
      BYTECHEF_DATASOURCE_URL: jdbc:postgresql://postgres:5432/bytechef
      BYTECHEF_DATASOURCE_USERNAME: postgres
      BYTECHEF_DATASOURCE_PASSWORD: change-me
      BYTECHEF_SECURITY_REMEMBER_ME_KEY: replace-with-a-random-secret
      BYTECHEF_SCHEDULER_PROVIDER: JOBRUNR
      BYTECHEF_SCHEDULER_JOBRUNR_DASHBOARD_ENABLED: "true"
      BYTECHEF_SCHEDULER_JOBRUNR_DASHBOARD_PORT: "8000"
      BYTECHEF_SCHEDULER_JOBRUNR_DASHBOARD_USERNAME: admin
      BYTECHEF_SCHEDULER_JOBRUNR_DASHBOARD_PASSWORD: change-me-too
      BYTECHEF_SCHEDULER_JOBRUNR_POLL_INTERVAL_IN_SECONDS: "5"

volumes:
  bytechef_db:
```

Start it with `docker compose up -d`:

1. Open **ByteChef** at `http://localhost:8080`, create a project, add a Schedule trigger (for example, every minute or a daily cron), publish, and enable the deployment.
2. Open the **JobRunr Dashboard** at `http://localhost:8000` using the basic auth credentials you set above. (Always set both username and password when port `8000` is reachable, since anyone on the dashboard can trigger or delete jobs.)
3. Watch the recurring job appear immediately under **Recurring Jobs**, see each execution tick into **Succeeded**, and restart the ByteChef container to watch the schedule pick right back up from PostgreSQL without missing a beat.

Already running ByteChef on Quartz? Flipping the environment variable does not migrate existing rows in `qrtz_*` tables. Disable your deployments while still on `QUARTZ`, wait for any pending `Wait` deadlines to finish, restart with `BYTECHEF_SCHEDULER_PROVIDER=JOBRUNR`, and re-enable your deployments so ByteChef registers every trigger cleanly in JobRunr.

## Where OSS fits, and when teams outgrow it

The ByteChef integration ships with **JobRunr OSS**, which is free and open source (LGPL v3, isolated in ByteChef's `platform-scheduler-jobrunr` module). It is a great fit for self-hosted automation teams running up to ~100 active schedule and polling triggers in a single-tenant deployment, with a configurable poll interval (15 seconds by default, down to a 5-second minimum).

As an automation platform scales up to hundreds of customer tenants or thousands of concurrent recurring workflows, teams eventually run into needs beyond the OSS defaults: removing the 100 recurring jobs guideline, priority queues so paying tenants or urgent webhooks never wait behind bulk batch jobs, advanced cron rules (`L`, `W`, `#`), dashboard SSO, or multi-cluster observability. That is where JobRunr Pro comes in later, without changing how your workflows are designed.

## Two European open-source Java projects, better together

ByteChef and JobRunr share the same philosophy: Java developers should be able to self-host serious, production-grade automation on boring, reliable infrastructure without gluing together five different services.

Quartz remains ByteChef's default, and AWS EventBridge stays right where it is for ByteChef Cloud. Now, if you want SQL-native durable jobs and a live debugging dashboard out of the box, JobRunr OSS is one environment variable away.

Check out the merged implementation in [bytechefhq/bytechef](https://github.com/bytechefhq/bytechef/issues/7921), see [how JobRunr compares to Quartz](/en/blog/quartz-vs-jobrunr/), or explore the [JobRunr documentation](/en/documentation/) to see what else you can run on PostgreSQL alone.
