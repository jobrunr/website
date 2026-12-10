---
title: "Quarkus extension"
description: "JobRunr has excellent support for Quarkus thanks to the JobRunr Quarkus Extension"
date: 2021-08-24T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu: 
  sidebar:
    parent: 'configuration'
    weight: 20
---
Integration with Quarkus cannot be easier using the `quarkus-jobrunr` extension! There is even a complete example project available at [https://github.com/jobrunr/example-quarkus](https://github.com/jobrunr/example-quarkus)

__To add JobRunr to your Quarkus project, these are the steps you need to take:__
1. Depending on your version of Spring Boot, add the `quarkus-jobrunr` dependency to your project
2. Configure JobRunr via the Spring `application.properties` file
3. Inject the `JobScheduler` or `JobRequestScheduler` bean and use it to create background jobs!

> [!PRO]
> Do you want to create jobs that automatically participate in the transactions managed by Quarkus? Then checkout [JobRunr Pro]({{<ref "documentation/scheduler/pro/transactions">}})!

> [!PRO]
> Need more details about classes and methods? Check out our [JavaDocs for Quarkus](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/quarkus-jobrunr-pro/latest) for the complete API reference.

## Add the dependency to the extension
As the Quarkus Extension is available in Maven Central, all you need to do is add this dependency:

{{< codetabs category="dependency" >}}
{{< codetab label= "Maven" >}}
```xml
<dependency> 
    <groupId>org.jobrunr</groupId> 
    <artifactId>quarkus-jobrunr</artifactId> 
    <version>{{< param "JobRunrVersion" >}}</version> 
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:quarkus-jobrunr:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}

> [!IMPORTANT]
> Do note that if you are **not** working in a web environment, you also need to add a JSON serialization library. See the [serialization]({{< ref "../../serialization/_index.md" >}}) page for available options and configuration.

## Configure JobRunr
JobRunr can be configured easily in your `application.properties`. If you only want to schedule jobs, you don't need to do anything. If you want to have a `BackgroundJobServer` to process background jobs or the dashboard enabled, just add the following properties to the `application.properties`:

```properties
quarkus.jobrunr.background-job-server.enabled=true
quarkus.jobrunr.dashboard.enabled=true

```

These are disabled by default so that your web application does not start processing jobs by accident.


> [!NOTE]
> The `quarkus-jobrunr` extension will try to either use an existing `DataSource` bean for relational databases or it will use one of the provided NoSQL client beans (like `MongoClient` for MongoDB). <br/>
> If no such bean is defined, you will either need to define it or create a `StorageProvider` bean yourself.

## Features
The JobRunr Quarkus extension not only adds distributed background Job Processing to your application but also adds Smallrye health checks and micrometer performance counters.

## Advanced configuration
Every aspect of JobRunr can be configured via the `application.properties`. Below you will find all settings including their default value.

```properties
quarkus.jobrunr.database.skip-create=false
quarkus.jobrunr.database.table-prefix= # allows to set a table prefix (e.g. schema for all tables)
quarkus.jobrunr.database.datasource= # allows to specify a DataSource specifically for JobRunr
quarkus.jobrunr.database.type= # if you have multiple supported storage providers available in your application (e.g. an SQL DataSource and a NoSQL one), it allows to specify which database to choose. Valid values are 'sql', 'mongodb'.
quarkus.jobrunr.jobs.default-number-of-retries=10 # the default number of retries for a failing job
quarkus.jobrunr.jobs.retry-back-off-time-seed=3 # the default time seed for the exponential back-off policy.
quarkus.jobrunr.jobs.delete-succeeded-jobs-after=36h # succeeded jobs will go to the deleted state after 36 hours
quarkus.jobrunr.jobs.permanently-delete-deleted-jobs-after=72h # deleted jobs will be deleted permanently after 72 hours
quarkus.jobrunr.job-scheduler.enabled=true # allows to enable the JobScheduler or JobRequestScheduler (this is a runtime configuration)
quarkus.jobrunr.background-job-server.included=true # allows to include or exclude the BackgroundJobServer resources (this is a build time configuration)
quarkus.jobrunr.background-job-server.enabled=false # allows to enable or disable the background job server (this is a runtime configuration)
quarkus.jobrunr.background-job-server.worker-count= # this value normally is defined by the amount of CPU's that are available
quarkus.jobrunr.background-job-server.poll-interval=15 # check for new work every 15 seconds
quarkus.jobrunr.background-job-server.delete-succeeded-jobs-after=36h # DEPRECATED, use quarkus.jobrunr.jobs.delete-succeeded-jobs-after
quarkus.jobrunr.background-job-server.permanently-delete-deleted-jobs-after=72h # DEPRECATED, use quarkus.jobrunr.jobs.permanently-delete-deleted-jobs-after
quarkus.jobrunr.background-job-server.interrupt-jobs-await-duration-on-stop=10s # how long to wait for running jobs to finish when the server is stopped
quarkus.jobrunr.background-job-server.metrics.enabled=false # Micrometer integration: reports server metrics (cpu usage, memory usage, worker pool size, etc.)
quarkus.jobrunr.dashboard.included=true # allows to include or exclude the Dashboard web server resources (this is a build time configuration)
quarkus.jobrunr.dashboard.enabled=false # allows to enable or disable the Dashboard web server (this is a runtime configuration)
quarkus.jobrunr.dashboard.port=8000 # the port on which to start the dashboard
quarkus.jobrunr.miscellaneous.allow-anonymous-data-usage=true # this sends the amount of succeeded jobs for marketing purposes
```

> [!NOTE]
> Since JobRunr 8.8.1, the job retention settings moved from `quarkus.jobrunr.background-job-server.*` to `quarkus.jobrunr.jobs.*`. The old properties still work but are deprecated - prefer the `quarkus.jobrunr.jobs.*` form in new configuration.