---
plan: "pro"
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
> Circuit breakers will only stop jobs that are still `Enqueued` when they attempt to move to `Processing`. If a job is already in processing it will finish executing before it gets moved to `Pending`.

On this page, you will learn how to:
- [Set up a circuit breaker configuration]()
