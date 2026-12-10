---
title: "Dashboard"
description: "The built-in dashboard gives you helpful insights into your background jobs"
date: 2020-04-30T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
keywords: ["dashboard", "fluent configuration", "spring configuration", "job overview", "find dashboard", "spring boot java configuration", "dashboard board"]
layout: "documentation"
menu:
  sidebar:
    identifier: dashboard
    name: Dashboard
    weight: 30
aliases: ["/documentation/background-methods/dashboard"]
---

JobRunr includes a built-in dashboard which gives helpful insights into your background job methods. The dashboard allows you to see and control any aspect of background job processing - you have a detailed view on any exception that occurred and you can see the complete background job history.

## Configuration

The dashboard is disabled by default. Enable it on the instances that should serve it. Once enabled, it is available on the following url: [http://localhost:8000](http://localhost:8000). Of course, the port is configurable:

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

> Do you want a more powerful dashboard with authentication, configurable context path or even embedded within Spring, Micronaut or Quarkus? Then have a look at the [JobRunr Pro Dashboard]({{<ref "documentation/dashboard/pro/advanced-dashboard">}})!

### Changing displayed job names
You can easily configure your job name and some job labels for the dashboard by means of the `@Job` annotation:
<figure>

```java
@Job(name = "Sending email to %2 (requestId: %X{request.id})", labels = {"tenant:%0", "email"})
public void sendEmail(String tenant, String from, String to, String subject, String body) {
    // business code here
}
```
<figcaption>We can use the @Job annotation to provide the dashboard with a readable Job name and some labels. These properties support parameter substitution. In the example above, %2 will be replaced with the `to` parameter. You can also access the SLF4J Mapped Diagnostic Context (see %X{request.id}). The same is also possible for labels.</figcaption>
</figure>

This is of-course also possible using the `JobBuilder` pattern:
<figure>

```java
jobScheduler.create(aJob()
    .withName("Sending email to " + to)
    .withLabels("tenant:" + tenant, "email")
    .withJobLambda(() -> emailService.sendEmail(tenant, from, to, subject, body)))
```
<figcaption>We can use the JobBuilder pattern to provide the dashboard with a readable Job name and some labels.</figcaption>
</figure>


## Visualizing your jobs progress

Once you have created your jobs, you may want to see how a job has progressed over time, and there are two ways to do this. You can use the traditional history timeline view, where each state is listed as a card in a list, or the Gantt chart view. The Gantt chart view shows the states that a job went through sequentially through time, which makes it easier to identify which steps fail more often, for example when using [durable executions](https://www.jobrunr.io/en/guides/advanced/durable-executions/).

![](/guides/migration/v9/timeline-visualization.png "An example of what the new visualization looks like for a job that leverages durable executions with 2 retries.")

## Screenshots

![](/documentation/jobrunr-overview-1.webp "A complete overview of the amount of jobs that are being processed")

![](/documentation/jobs-enqueued.webp "An overview of all enqueued jobs")

![](/documentation/job-details-failed-2.webp "When a job failed, you see a detailed message why it did fail")

![](/documentation/job-details-succeeded.webp "A detailed overview of a succeeded job")

![](/documentation/recurring-jobs-1.webp "An overview of all recurring jobs with the ability to trigger or delete them")

![](/documentation/job-servers.webp "An overview of all background job servers processing background jobs")

## JobRunr Pro comes with handy dashboard improvements

![](/documentation/jobrunr-pro-enqueued.webp "Thanks to queues, we have an overview how many jobs are enqueued on the high-prio queue, standard queue and low-prio queue")

![](/documentation/jobrunr-pro-batches.webp "The Pro version also gives an overview of all your batches")

![](/documentation/jobrunr-pro-batch-details.webp "Follow up on your batch jobs thanks to the enhanced job details of a batch job")
