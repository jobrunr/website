---
title: "Spring Boot starter"
description: "JobRunr has excellent Spring support thanks to the jobrunr-spring-boot-starter"
date: 2021-08-24T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu: 
  sidebar:
    parent: 'configuration'
    weight: 10
---

Integration with Spring cannot be easier using the `jobrunr-spring-boot-3-starter` or `jobrunr-spring-boot-4-starter`! There is even a complete example project available at [https://github.com/jobrunr/example-spring](https://github.com/jobrunr/example-spring).

> [!TIP]
> Prefer watching? Check out the full tutorial: [How to Run Background Jobs in Spring Boot 4 with JobRunr](https://youtu.be/72OJux5H2Ng) on YouTube.

> [!IMPORTANT]
> The `jobrunr-spring-boot-starter` and `jobrunr-spring-boot-2-starter` are no longer supported! In JobRunr Pro, support for Spring Boot 2 is still available.

__To add JobRunr to your Spring project, these are the steps you need to take:__
1. Depending on your version of Spring Boot, add the `jobrunr-spring-boot-4-starter` (or `jobrunr-spring-boot-3-starter`) dependency to your project
2. Configure JobRunr via the Spring `application.properties` file
3. Inject the `JobScheduler` or `JobRequestScheduler` bean and use it to create background jobs!

> [!PRO]
> Do you want to create jobs that automatically participate in the transactions managed by Spring? Then checkout [JobRunr Pro]({{<ref "documentation/scheduler/pro/transactions">}})!

> [!PRO]
> Need more details about classes and methods? Check out our JavaDocs for [SpringBoot 2](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/jobrunr-pro-spring-boot-2-starter/latest), [SpringBoot 3](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/jobrunr-pro-spring-boot-3-starter/latest) or [SpringBoot 4](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/jobrunr-pro-spring-boot-4-starter/latest) for the complete API reference.

## Add the dependency to the starter
As `jobrunr-spring-boot-4-starter` is available in Maven Central, all you need to do is add this dependency:

{{< codetabs category="dependency" >}}
{{< codetab label="Maven" >}}
```xml
<dependency> 
    <groupId>org.jobrunr</groupId> 
    <artifactId>jobrunr-spring-boot-4-starter</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version> 
</dependency>
{{< /codetab >}} 
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-spring-boot-4-starter:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}

> [!NOTE]
> The `jobrunr-spring-boot-4-starter` artifact is available in JobRunr 8.3.0 and higher.

> [!IMPORTANT]
> Do note that if you are **not** working in a web environment, you also need to add a JSON serialization library. See the [serialization]({{< ref "../../serialization/_index.md" >}}) page for available options and configuration.


## Configure JobRunr
JobRunr can be configured easily in your `application.properties`. If you only want to schedule jobs, you don't need to do anything. If you want to have a `BackgroundJobServer` to process background jobs or the dashboard enabled, just add the following properties to the `application.properties`:

```properties
jobrunr.background-job-server.enabled=true
jobrunr.dashboard.enabled=true
```

These are disabled by default so that your web application does not start processing jobs by accident.


> The `jobrunr-spring-boot-starter` will try to either use an existing `DataSource` bean for relational databases or it will use one of the provided NoSQL client beans (like `MongoClient` for MongoDB). <br/>
> If no such bean is defined, you will either need to define it or create a `StorageProvider` bean yourself.

## Features

`jobrunr-spring-boot-3-starter` not only adds distributed background Job Processing to your application but also add health actuators and micrometer performance counters.

## Advanced configuration

Every aspect of JobRunr can be configured via the `application.properties`. Below you will find all settings including their default value.

```properties
jobrunr.database.skip-create=false
jobrunr.database.table-prefix= # allows to set a table prefix (e.g. schema  or schema and tableprefix for all tables. e.g. MYSCHEMA._jobrunr)
jobrunr.database.database-name=jobrunr # Override the default database name to use (e.g. use main application database)
jobrunr.database.datasource= # allows to specify a DataSource specifically for JobRunr
jobrunr.database.type= # if you have multiple supported storage providers available in your application (e.g. an SQL DataSource and a NoSQL one), it allows to specify which database to choose. Valid values are 'sql', 'mongodb'.
jobrunr.jobs.default-number-of-retries=10 #the default number of retries for a failing job
jobrunr.jobs.retry-back-off-time-seed=3 #the default time seed for the exponential back-off policy.
jobrunr.jobs.delete-succeeded-jobs-after=36h #succeeded jobs will go to the deleted state after 36 hours
jobrunr.jobs.permanently-delete-deleted-jobs-after=72h #deleted jobs will be deleted permanently after 72 hours
jobrunr.jobs.metrics.enabled=false #Micrometer integration - this was true in v5.
jobrunr.job-scheduler.enabled=true
jobrunr.background-job-server.enabled=false
jobrunr.background-job-server.worker-count= #this value normally is defined by the amount of CPU's that are available
jobrunr.background-job-server.poll-interval-in-seconds=15 #check for new work every 15 seconds
jobrunr.background-job-server.delete-succeeded-jobs-after=36h # DEPRECATED, use jobrunr.jobs.delete-succeeded-jobs-after
jobrunr.background-job-server.permanently-delete-deleted-jobs-after=72h # DEPRECATED, use jobrunr.jobs.permanently-delete-deleted-jobs-after
jobrunr.background-job-server.interrupt-jobs-await-duration-on-stop=10s #how long to wait for running jobs to finish when the server is stopped
jobrunr.background-job-server.metrics.enabled=true # Micrometer integration: reports server metrics (cpu usage, memory usage, worker pool size, etc.)
jobrunr.dashboard.enabled=false
jobrunr.dashboard.port=8000 #the port on which to start the dashboard
jobrunr.dashboard.username= # The username for the basic authentication which protects the dashboard. By default, no authentication is required
jobrunr.dashboard.password= # The password for the basic authentication user which protects the dashboard
jobrunr.miscellaneous.allow-anonymous-data-usage=true #this sends the amount of succeeded jobs for marketing purposes
```

> [!NOTE]
> Since JobRunr 8.8.1, the job retention settings moved from `jobrunr.background-job-server.*` to `jobrunr.jobs.*`. The old properties still work but are deprecated - prefer the `jobrunr.jobs.*` form in new configuration.

See the [Carbon Aware Job Processing docs](/en/documentation/configuration/carbon-aware/) for info on how to configure Carbon Aware specific properties. 