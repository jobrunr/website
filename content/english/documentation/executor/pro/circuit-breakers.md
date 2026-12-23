---
plan: ["pro", "wip"]
title: "Circuit breakers"
description: "Stop hammering your services when they go down thanks to JobRunr Pro's circuit breakers."
date: 2026-12-14T00:00:00+01:00
lastmod: 2026-12-14T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: circuit-breakers
    parent: executor
    weight: 63
aliases: ["/documentation/pro/circuit-breakers"]
draft: true
---

A `circuit breaker` enables you to stop hammering an external API or other service when a certain number of exceptions occur consecutively, in a configured time period or in an amount of executions. We also you to automatically stop any jobs labeled with that circuit breaker from being processed. Alongside that, we also allow you to configure a stop period where no jobs will be processed for that breaker before gradual recovery begins.

> [!IMPORTANT]
> Circuit breakers will only stop jobs that are still `Enqueued` when they attempt to move to `Processing`. If a job is already in processing it will finish executing before it gets moved to `Pending`. <br><br>
> This also means that you may not see jobs immediately move to awaiting when a circuit breaker opens. We rely on workers attempting to start processing a job before moving it to awaiting.

On this page, you will learn how to:
- [Set up a circuit breaker configuration](#setting-up-a-circuit-breaker-configuration)
- [Configure the different types of circuit breakers](#configure-the-different-types-of-circuit-breakers)
- [How to use a circuit breaker when creating a job](#how-to-use-a-circuit-breaker-when-creating-a-job)
- [How circuit breakers recover](#how-circuit-breakers-recover)

## Setting up a circuit breaker configuration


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
           new DefaultCircuitBreaker()
               .withFailurePolicy(new ConsecutiveCircuitBreakerFailureRatePolicy(20)));
   }
 ```
 {{< /codetab >}}
 {{< /codetabs >}}


{{< codetabs category="config-style" >}}
 {{< codetab label="Properties" >}}
 ```properties
   jobrunr.jobs.circuit-breakers.io-breaker.exceptions=java.io.IOException,java.net.SocketTimeoutException
   jobrunr.jobs.circuit-breakers.io-breaker.backoff-period=PT5M
   jobrunr.jobs.circuit-breakers.io-breaker.failure-policy.type=sliding-time-window
   jobrunr.jobs.circuit-breakers.io-breaker.failure-policy.max-failures=5
   jobrunr.jobs.circuit-breakers.io-breaker.failure-policy.time-period=PT1M
   jobrunr.jobs.circuit-breakers.default-circuit-breaker.failure-policy.type=consecutive
   jobrunr.jobs.circuit-breakers.default-circuit-breaker.failure-policy.max-consecutive-failures=20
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
             type: sliding-time-window
             max-failures: 5
             time-period: PT1M
         default-circuit-breaker:
           failure-policy:
             type: consecutive
             max-consecutive-failures: 20
 ```

 {{< /codetab >}}
 {{< /codetabs >}}

> [!NOTE]
> For quarkus, all property names need to be prefixed with `quarkus`.

## Configure the different types of circuit breakers
### Consecutive failure rate policy

### Sliding execution window failure rate policy

### Sliding time window failure rate policy


## How to use a circuit breaker when creating a job

## How circuit breakers recover


