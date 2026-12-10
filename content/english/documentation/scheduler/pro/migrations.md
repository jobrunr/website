---
plan: "pro"
title: "CI / CD & job migrations"
description: "Easier continuous delivery thanks to job migrations "
keywords: ["ci", "cd", "continuous delivery", "refactoring", "cd ci", "continuous integration and continuous delivery", "continuous integration", "ci and cd", "continuous integration continuous delivery", "ci & cd", "continuous integration and delivery", "continuous integration pipeline", "ci deployment", "ci cd continuous integration continuous deployment", "ci cd", "cd s", "cd deployment", "ci ou cd", "cicd it", "continuous integration is", "integration delivery"]
date: 2020-08-27T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: job-migrations
    parent: scheduler
    weight: 75
aliases: ["/documentation/pro/migrations"]
---
{{< trial-button >}}

## Prevent JobNotFoundExceptions thanks to the JobRegressionGuard
Are you applying some of Uncle Bob's tips and tricks from his great book **Clean Code**? It probably also means you're sometimes refactoring... but what about your existing jobs in production? Won't they break? Will you know if they break?

JobRunr Pro has you covered thanks to the `JobRegressionGuard`:
<figure>

```java
@Test
void validateExistingJobs() {
    JobRegressionGuard jobRegressionGuard = new JobRegressionGuard();
    jobRegressionGuard.validateJobs("<url to your staging/production dashboard>");
}
```
<figcaption>This simple unit test will notify you if you did some refactorings that are not compatible with the jobs in production.</figcaption>
</figure>


## Migrate your jobs with ease
Do you have a lot of scheduled jobs planned in the future? And you need to do some refactoring? Just migrate your existing jobs to your new API and continue delivering working jobs with each deploy.

A job migration could not have been easier with the new migrations API.
<figure>

```java
JobRunrPro
    .configure()
    .useJobNotFoundConfiguration(usingStandardJobNotFoundConfiguration()
            .andMigrateScheduledJobsThatAreNotFound(
                    ((scheduledJobMatcher, scheduledJobUpdater) -> {
                        if (scheduledJobMatcher.matches(TestService.class, "doWorkThatDoesNotExist")) {
                            scheduledJobUpdater.setMethodName("doWork");
                        }
                    }),
                    ((scheduledJobMatcher, scheduledJobUpdater) -> {
                        if (scheduledJobMatcher.matches("i.dont.exist.Class")) {
                            scheduledJobUpdater.deleteJob();
                        }
                    })
    ))
```
<figcaption>

You can easily update jobs that do not exist anymore in your code via the scheduledJobUpdater class. Of course, you can also add, remove and even update parameters from your old jobs.
</figcaption>
</figure>

These new migrations are also supported via the framework integrations using the `ScheduledJobThatDoNotExistAnymoreMigrations` bean.

<figure>

```java
@Singleton
public ScheduledJobThatDoNotExistAnymoreMigrations scheduledJobThatDoNotExistAnymoreMigrations() {
    return new ScheduledJobThatDoNotExistAnymoreMigrations(
        ((scheduledJobMatcher, scheduledJobUpdater) -> {
            if (scheduledJobMatcher.matches(TestService.class, "doWorkThatDoesNotExist")) {
                scheduledJobUpdater.setMethodName("doWork");
            }
        }),
        ((scheduledJobMatcher, scheduledJobUpdater) -> {
            if (scheduledJobMatcher.matches("i.dont.exist.Class")) {
                scheduledJobUpdater.deleteJob();
            }
        })
    );
}
```
<figcaption>

Updating existing jobs is possible in Spring, Micronaut and Quarkus by creating a ScheduledJobThatDoNotExistAnymoreMigrations bean.
</figcaption>
</figure>

> Note that the above example is just using a fraction of the API - the actual API to update jobs is much more extensive.

{{< trial-button >}}