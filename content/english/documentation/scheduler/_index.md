---
title: "Job Scheduler"
description: "Background jobs in JobRunr are just Java 8 lambdas - easy peasy!"
keywords: ["dashboard", "best practices", "scheduling jobs", "recurring jobs", "free job scheduler", "jobrunr dashboard", "java function as parameter", "java args"]
date: 2020-04-30T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: scheduler
    name: Scheduler
    weight: 15
aliases: ["/documentation/background-methods"]
---

JobRunr offers two sets of APIs for scheduling background work:

- **Creating and managing jobs**, with the `JobScheduler` (jobs as [Java 8 lambdas](#java-8-lambdas)) and the `JobRequestScheduler` (jobs as [JobRequests](#jobrequests)).
- **Configuring jobs**, like their name, amount of retries or labels, with the [`@Job` annotation](#the-job-annotation) or the [`JobBuilder`](#the-jobbuilder).

> [!IMPORTANT]
> All your servers __must run the same version of your code__! If your webapp server has a newer version with a method signature that is not compatible with the server that processes your background jobs, a NoSuchMethod Exception will be thrown and job processing will fail! <br>As of JobRunr v1.1.0, the dashboard shows an error if there are jobs which cannot be found.

## Creating jobs

Each scheduler has a static equivalent you can call from anywhere: `BackgroundJob` for the `JobScheduler`, and `BackgroundJobRequest` for the `JobRequestScheduler`. They offer the same methods (`enqueue`, `schedule`, `scheduleRecurrently`, `delete`, ...). Prefer the instances when your framework supports dependency injection (Spring, Quarkus, Micronaut); the static classes are handy when it does not, or when you configure JobRunr with the [fluent API]({{< ref "documentation/configuration/fluent" >}}).

```java
// With an injected JobScheduler
jobScheduler.enqueue(() -> System.out.println("Hello, world!"));
```

```java
// With the static BackgroundJob
BackgroundJob.enqueue(() -> System.out.println("Hello, world!"));
```

The examples below use one or the other, but you can choose the one that fits best in your project.

### Java 8 lambdas
Background jobs using Java 8 lambdas in JobRunr look like regular method calls. Background jobs can use both instance and static method calls as in the following example.

```java
BackgroundJob.<EmailSender>enqueue(x -> x.send("jobrunr@example.com"));
```

```java
BackgroundJob.enqueue(() -> System.out.println("Hello, world!"));
```

Unlike usual method invocations which are run instantly, these methods are in fact Java 8 Functional Interfaces and are executed asynchronously and - depending on the configuration - even outside the current JVM - when running multiple instances. So the purpose of the method calls above is to collect and serialize the following information:

- Type name, including package.
- Method name and its parameter types.
- Argument values.

Serialization is performed by your chosen [JSON serialization library]({{< ref "documentation/serialization" >}}) and the resulting JSON, shown below for the enqueue example above, is persisted using a `StorageProvider` making it available for processing in a different thread or even a different JVM. As we can see everything is passed by value, so heavy data structures will also be serialized and consume a lot of bytes in the RDBMS or NoSQL database.

```json
{
  "lambdaType": "org.jobrunr.jobs.lambdas.JobLambda",
  "className": "java.lang.System",
  "staticFieldName": "out",
  "methodName": "println",
  "jobParameters": [
    {
      "className": "java.lang.String",
      "object": "Hello, world!"
    }
  ]
}
```

#### Parameters
You can pass parameters along to your background job methods but these *should be kept as small as possible*. A parameter must either be:
- a type of java.lang like String, Integer, ...
- a custom class with a default no argument constructor - this to deserialize it from the `StorageProvider`

#### Method visibility
JobRunr only runs methods with `public` visibility. Unless you're using JobRunr Pro, where `package-private` methods are supported to code evolution.

#### Constraints
JobRunr uses some ASM magic to analyse the Job Lambda and covers most use cases. It is important to note the following:

**Only one method to enqueue is supported.** You can not enqueue the following job as it results in two jobs to run which is not supported and this will fail:

```java
BackgroundJob.enqueue(() -> {
  myService.createPDF();
  myService.sendPDF();
});
```

**You cannot pass IoC injected services as parameters to the lambda.** As the bean `MyService` is only retrieved from the IoC container when the job is about to run (so not during the scheduling phase), the following fails with a `NullPointerException` thrown by JobRunr, as `x` is null during the analysis:

```java
BackgroundJob.<MyService>enqueue(x -> doWork(x));
```

However, calling the method on `x` instead of passing `x` as a parameter will work:

```java
BackgroundJob.<MyService>enqueue(x -> x.doWork());
```

### JobRequests

Since JobRunr 4.0.0, jobs can also be created from a `JobRequest`. A `JobRequest` follows the command/commandHandler pattern: the `JobRequest` holds the data, its `JobRequestHandler` does the work.

```java
public class MyJobRequest implements JobRequest {

  private UUID id;

  public MyJobRequest(UUID id) {
    this.id = id;
  }

  @Override
  public Class<MyJobRequestHandler> getJobRequestHandler() {
      return MyJobRequestHandler.class;
  }

  public UUID getId() {
    return id;
  }

}
```

When using a `JobRequest` to create jobs it is important to note that the `JobRequest` itself is nothing more than a __data transfer object__. You should not pass services or beans with it. The smaller the `JobRequest` is, the better as it will be serialized to Json and stored in your StorageProvider.

> [!NOTE]
> Your `JobRequest` will be serialized and deserialized to/from Json. This also means that it needs a default no-arg constructor and that all fields must also be capable of being serialized/deserialized to/from Json.

A `JobRequestHandler` is a regular service (e.g. a Spring bean / a Micronaut singleton / a Quarkus singleton) where you can inject other services and must be resolvable by your IoC container. When your job will be invoked, JobRunr asks the IoC container for the relevant `JobRequestHandler`, calls the `run` method of the instance and passes the `JobRequest` as an argument. You can then use all the data from your `JobRequest` inside your `JobRequestHandler` to bring your job to a good end.

```java
@Component
public class MyJobRequestHandler implements JobRequestHandler<MyJobRequest> {

  @Inject
  private SomeService someService;

  @Override
  public void run(MyJobRequest jobRequest) {
      // do your background work here
  }
}
```

To create the job, pass the `JobRequest` to the `JobRequestScheduler` or `BackgroundJobRequest`:

```java
// With an injected JobRequestScheduler
jobRequestScheduler.enqueue(new MyJobRequest(id));
```

```java
// With the static BackgroundJobRequest
BackgroundJobRequest.enqueue(new MyJobRequest(id));
```

## Configuring jobs

A job's configuration, like its name, amount of retries or labels, can be set in two ways: statically with the `@Job` annotation, or at runtime with the `JobBuilder`.

> [!NOTE]
> If you do not change a `Job`'s configuration, default values will be used. These are often okay. For instance, a job's name is set to the method signature unless you override it.

> [!WARNING]
> If you annotate a method with `@Job`, you can't use a `JobBuilder` to enqueue it.

### The @Job annotation

Annotate the method that runs: the method called in your Java 8 lambda, or the `run` method of your `JobRequestHandler`.

```java
@Component
public class MyJobRequestHandler implements JobRequestHandler<MyJobRequest> {

  @Override
  @Job(name = "Some neat Job Display Name", retries = 2)
  public void run(MyJobRequest jobRequest) {
      // do your background work here
  }
}
```

JobRunr Pro adds more attributes, for instance for [priority queues]({{< ref "documentation/executor/pro/priority-queues" >}}), [mutexes]({{< ref "documentation/executor/pro/mutexes" >}}), [rate limiters]({{< ref "documentation/executor/pro/rate-limiters" >}}) and [timeouts]({{< ref "documentation/executor/pro/job-timeout" >}}).

#### Parameter substitution

The `name` and `labels` support parameter substitution: `%0`, `%1`, ... are replaced by the method arguments at that position, and `%X{key}` by the value of `key` in the SLF4J Mapped Diagnostic Context ([MDC]({{< ref "documentation/dashboard/logging-progress" >}}#mapped-diagnostic-context-mdc)).

```java
@Job(name = "Sending email to %0", labels = {"requestId:%X{request.id}"})
public void sendEmail(String to) {
    // business code here
}
```

Here, `%0` is replaced by the `to` argument and `%X{request.id}` by the `request.id` value from the MDC.

### The JobBuilder

Since JobRunr 6.0.0, the `JobBuilder` lets you configure a job at runtime, without an annotation. It accepts either a Java 8 lambda or a `JobRequest` and is passed to the `create` method of the matching scheduler.

With a Java 8 lambda, using `JobScheduler` or `BackgroundJob`:

```java
jobScheduler.create(aJob()
  .withName("A job requested for " + name)
  .withAmountOfRetries(3)
  .withLabels("tenant-A", "from-rest-api")
  .withJobLambda(() -> sampleService.executeExampleJob(name)));
```

With a `JobRequest`, using `JobRequestScheduler` or `BackgroundJobRequest`:

```java
jobRequestScheduler.create(aJob()
  .withName("A job requested for " + name)
  .withAmountOfRetries(3)
  .withLabels("tenant-A", "from-rest-api")
  .withJobRequest(new MyJobRequest(id)));
```

## Next steps

The following pages cover what you can do with the `JobScheduler` and `JobRequestScheduler`:

- [Enqueueing jobs]({{< ref "documentation/scheduler/enqueueing-jobs" >}}): run a job as soon as possible.
- [Scheduling jobs]({{< ref "documentation/scheduler/scheduling-jobs" >}}): run a job at a given moment in the future.
- [Recurring jobs]({{< ref "documentation/scheduler/recurring-jobs" >}}): run a job on a CRON expression or an interval.
- [Carbon aware jobs]({{< ref "documentation/scheduler/carbon-aware-jobs" >}}): run a job within a time margin, when carbon intensity is lowest.
- [Deleting jobs]({{< ref "documentation/scheduler/deleting-jobs" >}}): delete jobs and recurring jobs.
- [Passing arguments]({{< ref "documentation/scheduler/passing-arguments" >}}): pass data to your jobs.

JobRunr Pro adds [job chaining]({{< ref "documentation/scheduler/pro/job-chaining" >}}), [batches]({{< ref "documentation/scheduler/pro/batches" >}}), [replacing jobs]({{< ref "documentation/scheduler/pro/replace-jobs" >}}) and more.
