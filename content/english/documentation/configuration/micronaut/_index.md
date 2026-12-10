---
title: "Micronaut Integration"
description: "JobRunr has excellent support for Micronaut thanks to the JobRunr Micronaut Integration"
date: 2021-08-24T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu: 
  sidebar:
    parent: 'configuration'
    weight: 15
---
Integration with Micronaut cannot be easier thanks to the `jobrunr-micronaut-feature`! There is even a complete example project available at [https://github.com/jobrunr/example-micronaut](https://github.com/jobrunr/example-micronaut).

__To add JobRunr to your Micronaut project, these are the steps you need to take:__

1. Add the `jobrunr-micronaut-feature` dependency to your project
2. Add the `jobrunr-micronaut-annotations` annotation processor to your project
3. Configure JobRunr via the Micronaut `application.yml` file
4. Inject the `JobScheduler` or `JobRequestScheduler` bean and use it to create background jobs!

> [!PRO]
> Do you want to create jobs that automatically participate in the transactions managed by Micronaut? Then checkout [JobRunr Pro]({{<ref "documentation/scheduler/pro/transactions">}})!

> [!PRO]
> Need more details about classes and methods? Check out our [JavaDocs for Micronaut](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/jobrunr-pro-micronaut-feature/latest) for the complete API reference.

## Add the dependency to the extension
As the Micronaut Integration is available in Maven Central, all you need to do is add this dependency:

{{< codetabs category="dependency" >}}
{{< codetab label="Maven" >}}
```xml
<dependency> 
    <groupId>org.jobrunr</groupId> 
    <artifactId>jobrunr-micronaut-feature</artifactId> 
    <version>{{< param "JobRunrVersion" >}}</version> 
</dependency>
<!-- ... -->
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <version>3.7.0</version>
            <configuration>
                <source>1.8</source>
                <target>1.8</target>                  
                <annotationProcessorPaths>
                    <path>
                        <groupId>org.jobrunr</groupId>
                        <artifactId>jobrunr-micronaut-annotations</artifactId>
                        <version>{{< param "JobRunrVersion" >}}</version>
                    </path>        
                </annotationProcessorPaths>
            </configuration>
        </plugin>
<!-- .... -->
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-micronaut-feature:{{< param "JobRunrVersion" >}}'
annotationProcessor 'org.jobrunr:jobrunr-micronaut-annotations:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}

> [!IMPORTANT]
> Do note that if you are **not** working in a web environment, you also need to add a JSON serialization library. See the [serialization]({{< ref "../../serialization/_index.md" >}}) page for available options and configuration.

## Configure JobRunr
JobRunr can be configured easily in your `application.yml`. If you only want to schedule jobs, you don't need to do anything. If you want to have a `BackgroundJobServer` to process background jobs or the dashboard enabled, just add the following properties to the `application.yml`:

```yaml
jobrunr:
  background-job-server:
    enabled: true
  dashboard:
    enabled: true

```

These are disabled by default so that your web application does not start processing jobs by accident.


> The `jobrunr-micronaut-feature` will try to either use an existing `DataSource` bean for relational databases or it will use one of the provided NoSQL client beans (like `MongoClient` for MongoDB).<br/>
> If no such bean is defined, you will either need to define it or create a `StorageProvider` bean yourself.

## Features
The JobRunr Micronaut integration not only adds distributed background Job Processing to your application but also adds health endpoints and micrometer performance counters to the metrics endpoint.

## Advanced Configuration
Every aspect of JobRunr can be configured via the `application.yaml`. Below you will find all settings including their default value.

```yaml
jobrunr:
  database:
    skip-create: false
    table_prefix: # allows to set a table prefix (e.g. schema for all tables)
    datasource: # allows to specify a DataSource specifically for JobRunr
    type: # if you have multiple supported storage providers available in your application (e.g. an SQL DataSource and MongoDB), it allows to specify which database to choose. Valid values are 'sql', 'mongodb'.
  jobs:
    default-number-of-retries:10 #the default number of retries for a failing job
    retry-back-off-time-seed:3 #the default time seed for the exponential back-off policy.
    delete-succeeded-jobs-after: 36h #succeeded jobs will go to the deleted state after 36 hours
    permanently-delete-deleted-jobs-after: 72h #deleted jobs will be deleted permanently after 72 hours
  background-job-server:
    enabled: false
    worker-count: #this value normally is defined by the amount of CPU's that are available
    poll-interval-in-seconds: 15 #check for new work every 15 seconds
    delete-succeeded-jobs-after: 36 # DEPRECATED, use jobrunr.jobs.delete-succeeded-jobs-after
    permanently-delete-deleted-jobs-after: 72 # DEPRECATED, use jobrunr.jobs.permanently-delete-deleted-jobs-after
    interrupt-jobs-await-duration-on-stop: 10s #how long to wait for running jobs to finish when the server is stopped
    metrics:
      enabled: true # Micrometer integration: reports server metrics (cpu usage, memory usage, worker pool size, etc.)
  dashboard:
    enabled: false
    port: 8000 #the port on which to start the dashboard
  miscellaneous:
    allow-anonymous-data-usage: true #this sends the amount of succeeded jobs for marketing purposes
```

> [!NOTE]
> Since JobRunr 8.8.1, the job retention settings moved from `jobrunr.background-job-server.*` to `jobrunr.jobs.*`. The old properties still work but are deprecated - prefer the `jobrunr.jobs.*` form in new configuration.