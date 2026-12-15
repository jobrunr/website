---
title: "Dashboard"
description: "The built-in dashboard gives you helpful insights into your background jobs"
date: 2020-04-30T11:12:23+02:00
lastmod: 2026-12-14T00:00:00+01:00
keywords: ["dashboard", "fluent configuration", "spring configuration", "job overview", "find dashboard", "spring boot java configuration", "dashboard board"]
layout: "documentation"
menu:
  sidebar:
    identifier: dashboard
    name: Dashboard
    weight: 30
aliases: ["/documentation/background-methods/dashboard"]
---

JobRunr includes a built-in dashboard that gives helpful insights into your background jobs. The dashboard allows you to see and control any aspect of background job processing - you get a detailed view of any exception that occurred and the complete background job history.

## Configuration

The dashboard is disabled by default. Enable it on the instances that should serve it. 

> [!IMPORTANT]
> We recommend only having the dashboard enabled on a single server per cluster, this ensures that our heaviest query does not get run on multiple servers at the same time. There is no benefit to having multiple dashboards enabled within the same cluster as they will display the same information.

Once enabled, it is available on the following URL: [http://localhost:8000](http://localhost:8000). Of course, the port is configurable:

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

> [!TIP]
> Do you want a more powerful dashboard with authentication, a better overview page, configurable context path, or even embedded within Spring, Micronaut or Quarkus? Then have a look at the [JobRunr Pro Dashboard]({{<ref "documentation/dashboard/pro/advanced-dashboard">}})!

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

With either approach, you will be able to see the job's name and labels on the dashboard. If you don't configure a name, JobRunr derives one from your job's signature.

![](/documentation/dashboard/job-with-name-and-label.webp "A job configured with a name and 3 labels")

## Breakdown of the dashboard
### Home page
When you initially enter the dashboard you will be greeted with a page giving you an overview of your server performance and job processing.

![](/documentation/dashboard/overview.webp "The main dashboard overview page")

#### Job analytics {.pro}
JobRunr Pro enhances the home page to include more data about each job type to help you dig deeper into what is happening within your cluster. See the [advanced dashboard]({{<ref "documentation/dashboard/pro/advanced-dashboard/#an-improved-overview-page-with-job-analytics">}}) page for more.

![](/guides/migration/v9/new-dashboard.png "Dashboard page featuring server and job type analytics")

### Jobs page
While the home page helps you to get a general idea of how many jobs are being processed on your servers, you may want to know what is happening with each job, which is why the jobs page exists. Below you can see what the enqueued page looks like with a list of all your enqueued jobs. There are tabs on the side to help you navigate to the various states.

![](/documentation/dashboard/jobs-overview.webp "An overview of all enqueued jobs")

#### Individual job
While the overall view is useful to see the general state of jobs in your system, JobRunr also lets you drill into each job to see exactly what is happening. 

We provide two ways to see the state history of a job: a timeline or a Gantt chart.

##### Timeline view
The timeline view shows the sequence of states the job went through, from its creation until it last succeeded (or failed).

![](/documentation/dashboard/single-job-timeline.webp "The timeline overview of a succeeded job that had some failures")

##### Gantt view
We also give you an alternative way to view the history of your job: a Gantt chart. This makes it easy to see, for example, whether a given step is taking too long.

Until the job completes, you will see a dashed line going to the end of the bar to indicate the current state. 
![](/documentation/dashboard/single-job-in-progress.webp "The gantt overview of a job that is in progress")

Once the job has succeeded you will see the final outcome.
![](/documentation/dashboard/single-job-gantt.webp "The gantt overview of a succeeded job that had some failures")

If you make use of [durable executions]({{<ref "guides/advanced/durable-executions">}}) the Gantt view will also show you how long each step takes and, if a step has completed on a previous attempt, shows you that it was skipped.

![](/guides/migration/v9/timeline-visualization.png "An example of what a job that leverages durable executions with two retries looks like")

### Recurring jobs
The next page on the dashboard lets you see all of your recurring jobs with their schedules. It allows you to manually trigger recurring jobs and to delete them. If you want to pause recurring jobs, take a look at the [recurring-jobs page]({{<ref "documentation/scheduler/recurring-jobs#pause-and-resume-recurring-jobs">}}).

![](/documentation/dashboard/recurring-jobs.webp "An overview of your recurring jobs")

### Servers
The last page on the dashboard allows you to view all the background job servers connected to your cluster. 

![](/documentation/dashboard/servers.webp "An overview of your servers")

