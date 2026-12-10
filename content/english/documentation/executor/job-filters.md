---
title: "Job Listeners"
description: "Extend JobRunr with extra business processes using JobFilter Beans"
keywords: ["job filters", "filters", "job filter beans", "sprig job filter", "micronaut job filter", "quarkus job filter"]
date: 2020-08-27T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: job-filters
    parent: executor
    weight: 30
aliases: ["/documentation/pro/job-filters", "/documentation/executor/pro/job-filters"]
---

A `Job Filter` can be used to extend the functionality of JobRunr with extra business processes when a job succeeds or fails. They also exist in the free version but in the Pro version integration is a lot easier as any Spring / Micronaut / Quarkus Bean can become a `JobFilter`.

An example use case for a `JobFilter` is alerting when an important job fails.

> [!NOTE]
> Job Filters take their name from servlet filters, they are listeners to notify when a Job's state changes. You can think of them as lifecycle hooks.

## Usage
To create a Job Filter, just implement a bean with the interface [`JobClientFilter`](https://www.javadoc.io/doc/org.jobrunr/jobrunr/latest/org/jobrunr/jobs/filters/JobClientFilter.html) or [`JobServerFilter`](https://www.javadoc.io/doc/org.jobrunr/jobrunr/latest/org/jobrunr/jobs/filters/JobServerFilter.html). Other filters are also available like the [`ApplyStateFilter`](https://www.javadoc.io/doc/org.jobrunr/jobrunr/latest/org/jobrunr/jobs/filters/ApplyStateFilter.html) and the [`ElectStateFilter`](https://www.javadoc.io/doc/org.jobrunr/jobrunr/latest/org/jobrunr/jobs/filters/ElectStateFilter.html). JobRunr Pro also offers `BatchJobFilter` to be notified of a batch progress.

Below is an example implementation of `JobClientFilter` and `JobServerFilter`.

<figure>

```java
@Component
public class NotifyJobCreatedFilter implements JobClientFilter, JobServerFilter {
    
    private SlackNotificationService slackNotificationService;

    public NotifyJobCreatedFilter(SlackNotificationService slackNotificationService) {
        this.slackNotificationService = slackNotificationService;
    }

    void onCreated(Job job) {
        if("Monthly Stripe Report".equals(job.getJobName())) {
            slackNotificationService.sendNotification("#accounting-team", "Monthly Stripe Report is being generated");
        }
    }

    void onProcessingSucceeded(Job job) {
        if("Monthly Stripe Report".equals(job.getJobName())) {
            slackNotificationService.sendNotification("#accounting-team", "Monthly Stripe Report is generated.");
        }
    }

    void onProcessingFailed(Job job, Exception e) {
        if("Monthly Stripe Report".equals(job.getJobName())) {
            // optional logging that the job failed. Not sending a notification as Job will still be retried
        }
    }

    void onFailedAfterRetries(Job job) {
        if("Monthly Stripe Report".equals(job.getJobName())) {
            Optional<FailedState> lastJobStateOfType = job.getLastJobStateOfType(FailedState.class);
            String exceptionMessage = lastJobStateOfType.map(s -> s.getException().getMessage()).orElse("Unknown exception");
            slackNotificationService.sendNotification("#support-team", "Error generating Monthly Stripe Report." + exceptionMessage);
        }
    }
}
```