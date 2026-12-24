---
plan: ["pro", "wip"]
title: "Circuit breakers"
description: "Stop hammering your services when they go down thanks to JobRunr Pro's circuit breakers."
date: 2026-12-14T00:00:00+01:00
lastmod: 2026-12-24T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: circuit-breakers
    parent: executor
    weight: 63
aliases: ["/documentation/pro/circuit-breakers"]
---

A circuit breaker enables you to stop hammering an external API or other service when a certain number of exceptions occur consecutively, in a configured time period or in a number of executions. We allow you to automatically stop any jobs labeled with that circuit breaker from being processed. Alongside that, we allow you to configure a stop period where no jobs will be processed for that breaker before gradual recovery begins.

> [!IMPORTANT]
> Circuit breakers will only stop jobs that are still `ENQUEUED` when they attempt to move to `PROCESSING`. If a job is already in processing it will finish executing and only get circuit broken if it fails. <br><br>
> This also means that you may not see jobs immediately move to `AWAITING` when a circuit breaker opens. We rely on workers attempting to start processing a job before moving it to awaiting.

## Setting up a circuit breaker configuration
In order to set up circuit breakers for your application, you need to provide a `CircuitBreakerConfiguration`; this can be done using either beans or `application.properties`/`application.yml`.

When you specify a bean, if you want a breaker to apply to all jobs that do not have a breaker assigned, you can create a `DefaultCircuitBreaker`. The name of this circuit breaker will automatically be `default-circuit-breaker`, which means that you cannot use this name for any other breaker.

When you specify the name of a breaker you can use a traditional name or, as with `web-breaker-.+` below, a regex. This regex will then be matched against the name of the breaker configured for the job. If you do not specify an exception type for a breaker, it will automatically match all exceptions.

> [!IMPORTANT]
> Due to names supporting regex when you use characters that have meaning in regex within the name, such as `.` you will need to use regex to ensure they get treated as a character literal `\.`. For this reason we recommend using a `-` as the separator character.

The backoff period for a circuit breaker specifies how long it will stay open before recovery begins.

In this example we configure 3 circuit breakers, a circuit breaker with a fixed name that listens for `IOException` and `SocketTimeoutException`, a breaker that uses regex within the name listening to all exceptions, and a default breaker that also listens to all exceptions.

 {{< codetabs category="framework" >}}
 {{< codetab label="Fluent API" >}}
 ```java
   JobRunrPro
       .configure()
       ...
       .useCircuitBreaker(new CircuitBreakerConfiguration(
           new CircuitBreaker("io-breaker")
               .forExceptions(IOException.class, SocketTimeoutException.class)
               .withFailurePolicy(new SlidingTimeWindowCircuitBreakerFailureRatePolicy(5, Duration.ofMinutes(1)))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new CircuitBreaker("web-breaker-.+")
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(5))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new DefaultCircuitBreaker()
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(20))))
       .initialize();
 ```
 {{< /codetab >}}
 {{< codetab label="Spring" >}}
 ```java
   @Bean
   public CircuitBreakerConfiguration circuitBreakerConfiguration() {
       return new CircuitBreakerConfiguration(
           new CircuitBreaker("io-breaker")
               .forExceptions(IOException.class, SocketTimeoutException.class)
               .withFailurePolicy(new SlidingTimeWindowCircuitBreakerFailureRatePolicy(5, Duration.ofMinutes(1)))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new CircuitBreaker("web-breaker-.+")
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(5))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new DefaultCircuitBreaker()
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(20)));
   }
 ```
 {{< /codetab >}}
 {{< codetab label="Quarkus" >}}
 ```java
   @Produces
   @Singleton
   public CircuitBreakerConfiguration circuitBreakerConfiguration() {
       return new CircuitBreakerConfiguration(
           new CircuitBreaker("io-breaker")
               .forExceptions(IOException.class, SocketTimeoutException.class)
               .withFailurePolicy(new SlidingTimeWindowCircuitBreakerFailureRatePolicy(5, Duration.ofMinutes(1)))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new CircuitBreaker("web-breaker-.+")
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(5))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new DefaultCircuitBreaker()
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(20)));
   }
 ```
 {{< /codetab >}}
 {{< codetab label="Micronaut" >}}
 ```java
   @Singleton
   public CircuitBreakerConfiguration circuitBreakerConfiguration() {
       return new CircuitBreakerConfiguration(
           new CircuitBreaker("io-breaker")
               .forExceptions(IOException.class, SocketTimeoutException.class)
               .withFailurePolicy(new SlidingTimeWindowCircuitBreakerFailureRatePolicy(5, Duration.ofMinutes(1)))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new CircuitBreaker("web-breaker-.+")
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(5))
               .withBackoffPeriod(Duration.ofMinutes(5)),
           new DefaultCircuitBreaker()
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(20)));
   }
 ```
 {{< /codetab >}}
 {{< /codetabs >}}

When you configure circuit breakers using either properties or YAML, there are limitations to regex usage, so you will need to first use a common name to identify the breaker and then override the name by using the `pattern` property to specify the regex to use.

If a pattern is not specified, the identifier name will be used as the name.

{{< codetabs category="config-style" >}}
 {{< codetab label="Properties" >}}
 ```properties
   jobrunr.jobs.circuit-breakers.io-breaker.exceptions[0]=java.io.IOException
   jobrunr.jobs.circuit-breakers.io-breaker.exceptions[1]=java.net.SocketTimeoutException
   jobrunr.jobs.circuit-breakers.io-breaker.backoff-period=PT5M
   jobrunr.jobs.circuit-breakers.io-breaker.failure-policy.sliding-time-window.max-failures=5
   jobrunr.jobs.circuit-breakers.io-breaker.failure-policy.sliding-time-window.time-period=PT1M

   jobrunr.jobs.circuit-breakers.web-breaker.pattern=web-breaker-.+
   jobrunr.jobs.circuit-breakers.web-breaker.backoff-period=PT5M
   jobrunr.jobs.circuit-breakers.web-breaker.failure-policy.consecutive.max-consecutive-failures=5

   jobrunr.jobs.circuit-breakers.default-circuit-breaker.failure-policy.consecutive.max-consecutive-failures=20
 ```
 {{< /codetab >}}
 {{< codetab label="YAML" >}}
 ```yaml
   jobrunr:
     jobs:
       circuit-breakers:
         io-breaker:
           exceptions:
             - java.io.IOException
             - java.net.SocketTimeoutException
           backoff-period: PT5M
           failure-policy:
             sliding-time-window:
               max-failures: 5
               time-period: PT1M
         web-breaker:
           pattern: web-breaker-.+
           backoff-period: PT5M
           failure-policy:
             consecutive:
               max-consecutive-failures: 5
         default-circuit-breaker:
           failure-policy:
             consecutive:
               max-consecutive-failures: 20
 ```
 {{< /codetab >}}
 {{< /codetabs >}}

> [!NOTE]
> For Quarkus, all property names need to be prefixed with `quarkus`.

## Configure the different types of circuit breakers
We provide 3 different types of circuit breaker failure policies; you will find a description of each type and how to use them below.

### Consecutive failure rate policy
This circuit breaker policy triggers the circuit breaker after a certain number of consecutive failures. Once it is triggered, it will require the same number of successes in order to close. The maximum amount of consecutive failures is 100.

The example below creates a breaker with the name `my-breaker` and with a failure policy that will ensure that the breaker will open once there are 5 consecutive failures.

{{< codetabs category="config-style" >}}
{{< codetab label="Fluent API" >}}
```java
new CircuitBreaker("my-breaker")
    .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(5))
```
{{< /codetab >}}

{{< codetab label="Properties" >}}
```properties
jobrunr.jobs.circuit-breakers.my-breaker.failure-policy.consecutive.max-consecutive-failures=5
```
{{< /codetab >}}

{{< codetab label="YAML" >}}
```yaml
jobrunr:
  jobs:
    circuit-breakers:
      my-breaker:
        failure-policy:
          consecutive:
            max-consecutive-failures: 5
```
{{< /codetab >}}
{{< /codetabs >}}

### Sliding execution window failure rate policy
This circuit breaker policy triggers the circuit breaker after a certain number of failures within a certain number of executions. For example, 5/10 executions have to fail.
Once it is triggered, it will close once fewer than `max-failures` of the last executions have failed. For the example above, 6/10 executions have to succeed for it to close.

The maximum number of executions is 100, as with the consecutive failure rate policy, and the number of failures has to be less than or equal to the number of executions. 

The example below creates a breaker with the name `my-breaker` and with a failure policy that will ensure that the breaker will open once there are 5 failures in the last 10 executions.

{{< codetabs category="config-style" >}}
{{< codetab label="Fluent API" >}}
```java
new CircuitBreaker("my-breaker")
    .withFailurePolicy(new SlidingExecutionWindowCircuitBreakerFailureRatePolicy(5, 10))
```
{{< /codetab >}}

{{< codetab label="Properties" >}}
```properties
jobrunr.jobs.circuit-breakers.my-breaker.failure-policy.sliding-execution-window.max-failures=5
jobrunr.jobs.circuit-breakers.my-breaker.failure-policy.sliding-execution-window.executions=10
```
{{< /codetab >}}

{{< codetab label="YAML" >}}
```yaml
jobrunr:
  jobs:
    circuit-breakers:
      my-breaker:
        failure-policy:
          sliding-execution-window:
            max-failures: 5
            executions: 10
```
{{< /codetab >}}
{{< /codetabs >}}

### Sliding time window failure rate policy
This circuit breaker policy triggers the circuit breaker after a certain number of failures within a period of time. Once it is triggered, it will require the same number of successes in order to close (successes do not follow a sliding window).

The maximum time period is 60 minutes; there is no maximum number of failures.

> [!NOTE]
> For performance and database storage reasons, we do not recommend setting the number of failures to more than 100, although of course there is no limitation.

The example below creates a breaker with the name `my-breaker` and with a failure policy that will ensure that the breaker will open once there are 5 failures in the last 2 minutes.

{{< codetabs category="config-style" >}}
{{< codetab label="Fluent API" >}}
```java
new CircuitBreaker("my-breaker")
    .withFailurePolicy(new SlidingTimeWindowCircuitBreakerFailureRatePolicy(5, Duration.of(2, ChronoUnit.MINUTES)))
```
{{< /codetab >}}

{{< codetab label="Properties" >}}
```properties
jobrunr.jobs.circuit-breakers.my-breaker.failure-policy.sliding-time-window.max-failures=5
jobrunr.jobs.circuit-breakers.my-breaker.failure-policy.sliding-time-window.time-period=PT2M
```
{{< /codetab >}}

{{< codetab label="YAML" >}}
```yaml
jobrunr:
  jobs:
    circuit-breakers:
      my-breaker:
        failure-policy:
          sliding-time-window:
            max-failures: 5
            time-period: PT2M
```
{{< /codetab >}}
{{< /codetabs >}}

## How to use a circuit breaker when creating a job
If you do not specify a circuit breaker for a job explicitly, but you have a `default-circuit-breaker` configured, then that breaker will apply to this job.

You can set up the circuit breaker for a job using both the `JobBuilder` and the `@Job` annotation.

> [!WARNING]
> Unlike a job that does not specify a circuit breaker, a job that specifies a circuit breaker which does not exist will never be circuit broken.

### Using `@Job`
When using the `@Job` annotation you can either configure a circuit breaker with the fully qualified name, or you can use parameter substitution. Parameter substitution here works just like with all other elements in the annotation where `%0` will substitute for the first argument, etc.

Combined with regex for the name of the circuit breaker and parameter substitution in the `@Job` annotation, you can easily configure dozens of combinations for circuit breaker name and trigger conditions, each of which will act independently of all other versions of the name.

```java
@Job(circuitBreaker = "my-breaker")
public void doWorkWithCircuitBreaker() {
    // your business logic
}

@Job(circuitBreaker = "breaker-%0")
public void doWorkWithParameterSubstitution(int number) {
    // your business logic
}
```

In the example above if the `number` parameter is `5` for some jobs and `10` for others, then you will end up with 2 circuit breakers that will trigger independently of each other.

### Using `JobBuilder`
When using the `JobBuilder`, you will need to specify the `withCircuitBreaker` method for the job to have a circuit breaker apply to it.

```java
aJob()
    // ...
    .withCircuitBreaker("my-breaker");
```

## Compatibility & operation
Any type of job can be circuit broken. When a recurring job is circuit broken we treat the recurring job as paused and no further instances of that job will be executed. If a rate limited job gets circuit broken, it will be moved to the `AWAITING` state on the rate limiter after the breaker closes.

When a job gets circuit broken there are no retries consumed by the circuit breaker itself. The only consumed retries are due to previous failures.

When you configure a circuit breaker, each variant of that breaker (determined by the regex in the name) can be in one of 3 states, independent of other breakers that match the same configuration. 
- `CLOSED` meaning normal operation, jobs are not modified by the circuit breaker when it is closed except to release them from `AWAITING`. 
- `OPEN` meaning a full stop on processing any jobs with that circuit breaker, all affected jobs will move to `AWAITING`. 
- `HALF_OPEN` meaning that the breaker is in the [process of recovering](#how-circuit-breakers-recover), any jobs that are not the probe jobs will still get stopped.

## How circuit breakers recover
Before beginning to recover after opening, circuit breakers initially wait for the configured backoff period. If you configure this to be 5 minutes, for example, after the breaker opens, it will wait 5 minutes before trying to recover.

Once recovery begins, JobRunr releases probe jobs; these are jobs that were circuit broken but have been released to let them run and see how recovery is going. If the initial probe job succeeds then JobRunr releases 2 more, then 4 more, and so on, until it reaches the number dictated by your [failure policy](#configure-the-different-types-of-circuit-breakers).

If at any stage a probe job fails, then we move the breaker back to the open state and restart the recovery process.

> [!CAUTION]
> If you remove a circuit breaker from your configuration while the circuit breaker is `OPEN` or `HALF_OPEN`, you will end up with jobs in the `AWAITING` state that will never move to `ENQUEUED` or `PROCESSING`, and you will have to requeue them manually in order to get them to execute.

## Dashboard
You can also see the circuit breakers on the dashboard, see the [dashboard page]({{<ref "/documentation/dashboard/#circuit-breakers">}}).
