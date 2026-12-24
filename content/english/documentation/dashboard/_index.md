---
title: "Dashboard"
description: "The built-in dashboard gives you helpful insights into your background jobs"
date: 2020-04-30T11:12:23+02:00
lastmod: 2026-12-24T00:00:00+01:00
keywords: ["dashboard", "fluent configuration", "spring configuration", "job overview", "find dashboard", "spring boot java configuration", "dashboard board", "proxy", "set proxy in spring boot application", "spring boot set proxy", "dashboard server", "gdpr compliant"]
layout: "documentation"
menu:
  sidebar:
    identifier: dashboard
    name: Dashboard
    weight: 30
aliases: ["/documentation/background-methods/dashboard", "/documentation/pro/jobrunr-pro-dashboard"]
---

JobRunr includes a built-in dashboard that gives helpful insights into your background jobs. The dashboard allows you to see and control any aspect of background job processing - you get a detailed view of any exception that occurred and the complete background job history.

## Configuration

The dashboard is disabled by default. Enable it on the instances that should serve it. Once enabled, it is available on the following URL: [http://localhost:8000](http://localhost:8000). Of course, the port is configurable:

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunr.configure()
    .useDashboard(8000)
```
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```yaml
jobrunr:
  dashboard:
    enabled: true
    port: 8000
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.dashboard.enabled=true
quarkus.jobrunr.dashboard.port=8000
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.dashboard.enabled=true
jobrunr.dashboard.port=8000
```
{{< /codetab >}}
{{< /codetabs >}}

> [!WARNING]
> It is important that you **do not expose your dashboard publicly**, anyone who can reach it can read your jobs and perform destructive actions. When using JobRunr OSS you can protect it with [basic authentication]({{<ref "/documentation/deployment/#dashboard">}}). JobRunr Pro builds on this with per-user [authentication]({{<ref "/guides/authentication/basic-authentication/">}}) and, for JobRunr Pro Enterprise we offer support for [single sign on]({{<ref "/documentation/dashboard/pro/single-sign-on">}}). You can find more information at our [authentication guides]({{<ref "/guides/authentication/">}}).

> [!PRO]
> Do you want a more powerful dashboard with a better overview page, configurable context path, or even embedded within Spring, Micronaut or Quarkus? Then give [JobRunr Pro]({{<ref "/start-jobrunr-pro/">}}) a try!

### Changing a job's appearance
We provide a number of ways for you to customize how your jobs appear on the dashboard. You can easily configure your job name and some job labels for the dashboard by means of the `@Job` annotation:

```java
@Job(name = "Sending email to %2 (requestId: %X{request.id})", labels = {"tenant:%0", "email"})
public void sendEmail(String tenant, String from, String to, String subject, String body) {
    // business code here
}
```
These properties support parameter substitution. In the example above, `%2` will be replaced with the `to` parameter. You can also access the SLF4J Mapped Diagnostic Context (see `%X{request.id}`). The same is also possible for labels.

Configuration is also possible using the `JobBuilder` pattern:

```java
jobScheduler.create(aJob()
    .withName("Sending email to " + to)
    .withLabels("tenant:" + tenant, "email")
    .withJobLambda(() -> emailService.sendEmail(tenant, from, to, subject, body)))
```

With either approach, you will be able to see the job's name and labels on the dashboard. If you don't configure a name, JobRunr derives one from your job's signature. In the example below, we have created a job with a name of `process-payment` and 3 labels that include UUIDs.

![](/documentation/dashboard/job-with-name-and-label.webp "A job configured with a name and 3 labels")

## Dashboard pages

### Overview
The overview page gives you an overall look at your server performance and job processing. The page is aimed at giving you a snapshot of what is actually happening to your servers, are they running out of memory, CPU constrained, etc... But it also shows you what your servers processing throughput is like, if your jobs are taking too long you will see that new jobs get started less often. 

In the example below, we have a single server with relatively low memory and CPU usage with jobs being processed at a regular interval.

![](/documentation/dashboard/overview.webp "The main dashboard overview page")

#### Job analytics {.pro}
The JobRunr Pro dashboard improves this page with Job Analytics, so you also get an overview of how your jobs are performing. The Job Analytics show how many jobs succeeded, how many failed, how many retries have happened and more. This page also makes it easy to spot a server that's failing more jobs than the rest, or one that isn't picking up its share of the workload. The Job Analytics also help you to identify what exceptions are happening most often to detect patterns of failure.

You can select a signature from the table at the bottom of the page to get more details about what happened with that specific signature as well.

The time range is fully adjustable, so you can focus on the period that matters to you, be it yesterday or 2 weeks ago. This helps you not only see how many failures there are over time but also see the low throughput periods, such as during the weekend in our example below.

![](/guides/migration/v9/new-dashboard.png "Dashboard page featuring server and job type analytics")

### Jobs
The jobs page lets you see what is happening with each job. It lists your jobs by state, and below you can see the enqueued page with all of your enqueued jobs. There are tabs on the side to help you navigate to the various states.

For example, you can look at all jobs that are currently enqueued, and decide if you need to increase the number of servers if the queue gets too long.

![](/documentation/dashboard/jobs-overview.webp "An overview of all enqueued jobs")

#### Enhanced job filtering {.pro}
JobRunr Pro improves on this page, adding the ability for you to filter for a job using fine-grained filters. You can combine multiple filters to quickly find any job you are looking for using:
- Job Name
- Job Signature / Method Signature
- Last Exception thrown by the Job
- Job Fingerprint / Complete method with serialized parameters (toString())
- Any label the Job was given
- The queue the Job was submitted on
- The server tag of the Job
- The recurring job id
- Created after / Created before
- Updated after / Updated before
- ...

{{< video src="/documentation/jobrunr-pro-advanced-search.mp4" autoplay="true" width="100%" muted="true" loop="true" controls="true" >}}

To see a complete demo of JobRunr Pro with job filtering, have a look at this [blog post](/en/blog/2021-07-12-jobrunr-pro-v3.4.0).

> [!NOTE]
> This feature works great in combination with the [custom delete policies]({{< ref "documentation/executor/pro/custom-delete-policy" >}}). As you keep less data in your storage provider (either SQL or NoSQL), job filtering will be faster if there is less data.

#### Save your searches as custom views {.pro}

Thanks to custom views, you can save your currently applied job filters so you can reuse them later without copying the URL by hand. When using custom views you can not only select any of the existing job filters to apply, but also opt to show multiple different states in the same view.

For example, you could select all jobs where the signature is `org.jobrunr.TestService.doWork()` and that are in either the **Enqueued** or **Processing** states.

{{< image-grid cols="1.17fr 4.84fr" >}}
{{< image-grid-item src="/guides/migration/v9/custom-view-in-sidebar.png" alt="Dashboard sidebar with the Custom Views navigation" >}}
{{< image-grid-item src="/guides/migration/v9/custom-view.png" alt="Dashboard showing a custom job view" >}}
{{< /image-grid >}}

#### View your batches {.pro}
Thanks to the search function you can also filter to see only batch jobs, and within each batch job you can easily view the progress of the child jobs. You can also easily see the progress of all the child jobs within a given batch.

{{< video src="/documentation/batch-jobs.mp4" autoplay="true" width="100%" muted="true" loop="true" controls="true" >}}

#### Save time thanks to some usability improvements {.pro}
The JobRunr Pro dashboard also includes some usability improvements that save you a lot of time. Just requeue or delete all your failed jobs with one click. If you have any filters selected, those apply when you select all jobs on other pages too using the check box.

![](/documentation/jobrunr-pro-failed-requeue.webp "Thanks to some usability features, you can quickly requeue or delete all jobs.")

#### Protection against destructive actions {.pro}

The JobRunr Pro dashboard includes a confirmation dialog when attempting to execute a destructive action (e.g., deleting a job).

![](/documentation/jobrunr-pro-destructive-action.webp "To prevent misclicks, the UI shows a confirmation dialog for all destructive actions.")

#### Individual job
The individual job view lets you drill into a single job to see exactly what is happening. On this page you can view information about the job such as the job signature, the job id and which class the job is in. On this page you can also requeue/retry a job and delete it early.

In order to help you view a job's history more easily, we provide two ways to see the state history: a timeline or a Gantt chart.

##### Timeline view
The timeline view shows the sequence of states the job went through, from its creation until it last succeeded (or failed). Inside each state you can see what happened while that state was applicable. For example if you [log inside a job]({{<ref "/documentation/dashboard/logging-progress/#logging">}}), this will show up within the processing state. If a job fails, you will be able to see the exception that occurred here too.

![](/documentation/dashboard/single-job-timeline.webp "The timeline overview of a succeeded job that had some failures")

##### Gantt view
We also give you an alternative way to view the history of your job: a Gantt chart. This makes it easy to see, for example, whether a given step is taking too long.

Until the job completes, you will see a dashed line going to the end of the bar to indicate the current state. If you make use of [durable executions]({{<ref "guides/advanced/durable-executions">}}) the Gantt view will also show you how long each step takes and, if a step has completed on a previous attempt, shows you that it was skipped.
![](/guides/migration/v9/timeline-visualization.png "An example of what a job that leverages durable executions with two retries looks like")

Once the job has succeeded you will see the final outcome. The Gantt view also lets you mouse over the different steps and view their outcome, for example to view the exception on a failure, or how long a processing stage actually took.

### Recurring jobs
The recurring jobs page lists all of your recurring jobs with their schedules. It allows you to manually trigger recurring jobs and to delete them. 

> [!PRO]
> JobRunr Pro allows you to pause recurring jobs directly from the dashboard. This lets you have more fine-grained control over when your jobs run without deleting the recurring jobs. For more information see the [recurring-jobs page]({{<ref "documentation/scheduler/recurring-jobs#pause-and-resume-recurring-jobs">}}).

![](/documentation/dashboard/recurring-jobs.webp "An overview of your recurring jobs")

### Servers
The servers page shows all the background job servers connected to your cluster. You can view important information about each server here, for example memory usage. You can also view when the last server's heartbeat was, CPU usage and in JobRunr Pro, how many jobs it has processed.

> [!PRO]
> JobRunr Pro also lets you configure server tags to decide which jobs can process on which server. For example if you want all CPU heavy jobs to process on one server, you can configure this using [server tags]({{<ref "/documentation/executor/pro/server-tags/">}}).<br>
> JobRunr Pro also gives you the ability to pause all processing on a server from the dashboard, letting you temporarily stop a server from executing jobs if you see lots of failures associated with that server for example.

![](/documentation/dashboard/servers.webp "An overview of your servers")

### Dynamic queues {.pro}
The dynamic queues page allows you to view all the configured queues that are currently in use, and view how many jobs are in each state within that queue. From this page you can monitor queue performance and notice if more jobs are failing from one queue than another for example.

![](/documentation/dashboard/dynamic-queues.webp "An overview of your queues")

### Rate limiters {.pro}
The rate limiters page gives you an overview of your configured rate limiters and their type. The page also gives you the option to delete any rate limiters that you no longer want to apply. This page also enables you to view how many jobs have passed through the rate limiter and various other analytics.

![](/documentation/dashboard/rate-limiters.webp "An overview of your rate limiters")

### Circuit breakers {.pro .wip}
The circuit breakers page gives you a look at all your configured circuit breakers and details about those circuit breakers, such as what the trigger condition is. If you have multiple variants for your circuit breaker, here is where you will be able to expand the entries to see the states of all the variants.

![](/documentation/dashboard/circuit-breakers.webp "An overview of your circuit breakers")

## Easier proxying with a custom context path {.pro}
Are you running multiple instances of JobRunr inside your organization? Do you want to proxy them? Then a custom context path per JobRunr instance can make life easy. This can be enabled using either the Fluent API or the application configuration of the JobRunr Spring Boot Starter, the Micronaut integration or the Quarkus Extension.

To configure it, use the following settings:

```
jobrunr.dashboard.context-path=/my-context-path
```

For Quarkus, you need to prefix this with `quarkus.`.

Once configured, JobRunr will work with the context path configured by you - e.g. `http://localhost:8000/my-context-path/dashboard`.

## Embed the dashboard within a Spring application server {.pro-enterprise}
Using JobRunr Pro Enterprise, you can also embed the dashboard within your existing Spring Application. This means that the JobRunr dashboard will be hosted by Spring and you can add your own authentication and authorization using Spring Security.

To configure it, use the following settings:

```
jobrunr.dashboard.type=embedded
```

For Quarkus, you need to prefix this with `quarkus.`.

## GDPR and HIPAA compliant dashboard {.pro-enterprise}

Is your company operating in the medical or financial world and is your dashboard showing sensitive information? Do you still want your developers to quickly resolve any bugs and provide great support?

Thanks to the GDPR / HIPAA feature, any sensitive information will not be accessible in the dashboard anymore while still providing enough information to resolve bugs and provide support in case of unexpected exceptions.