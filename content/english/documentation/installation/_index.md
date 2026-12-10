---
title: "Installation"
description: "Add JobRunr or JobRunr Pro to your build, for plain Java, Spring Boot, Quarkus or Micronaut."
keywords: ["jobrunr installation", "jobrunr pro installation", "maven central", "jobrunr via maven", "jobrunr via gradle", "spring boot", "quarkus", "micronaut", "license key"]
date: 2020-04-30T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: installation
    weight: 3
aliases: ["/documentation/pro/installation"]
---

## Requirements
JobRunr works with Java 8 and up - You can integrate it with Spring framework, use it in Tomcat or any other Java framework.

When you depend on JobRunr via Maven or Gradle, the following dependencies are required:
- JobRunr itself
- [ASM](https://asm.ow2.io/) (optional when using JDK 25 or higher)
- A [JSON serialization library]({{< ref "documentation/serialization" >}}) (Jackson, Gson, JSON-B, or Kotlin Serialization)
- SLF4J

> [!IMPORTANT]
> All your servers must run the same version of your code! If your webapp server has a newer version with a method signature that is not compatible with the server that processes your background jobs, a NoSuchMethod Exception will be thrown and job processing will fail!

## Add JobRunr to your build

JobRunr is published on Maven Central. JobRunr Pro is published on a private Maven repository, which you can access with the credentials you received with your subscription. Pick your edition, framework and language to get the matching dependencies:

{{< install-selector >}}

{{< show-when edition="pro" >}}
Add the JobRunr Pro repository:

{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<repositories>
    <repository>
        <id>JobRunrPro</id>
        <url>https://repo.jobrunr.io/private-releases</url>
    </repository>
</repositories>
```

Then add your repository credentials to your Maven `settings.xml`:

```xml
<settings>
    <servers>
        <server>
            <id>JobRunrPro</id>
            <username>${jobrunrProAccess.userName}</username>
            <password>${jobrunrProAccess.password}</password>
        </server>
    </servers>
</settings>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
repositories {
    mavenCentral()
    maven {
        url "https://repo.jobrunr.io/private-releases"
        credentials {
            username "${jobrunrProAccess.userName}"
            password "${jobrunrProAccess.password}"
        }
    }
}
```

To keep the credentials out of your build file, set the `mavenUser` and `mavenPass` properties in the root `gradle.properties` file instead.
{{< /codetab >}}
{{< /codetabs >}}

Then add the dependency:
{{< /show-when >}}

{{< show-when edition="oss" framework="fluent-api other" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
<!-- Pick one JSON library: Jackson, Gson, JSON-B or Kotlin Serialization -->
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr:{{< param "JobRunrVersion" >}}'
// Pick one JSON library: Jackson, Gson, JSON-B or Kotlin Serialization
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="pro" framework="fluent-api other" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-pro</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
<!-- Pick one JSON library: Jackson, Gson, JSON-B or Kotlin Serialization -->
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-pro:{{< param "JobRunrVersion" >}}'
// Pick one JSON library: Jackson, Gson, JSON-B or Kotlin Serialization
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="oss" framework="spring" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-spring-boot-4-starter</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-spring-boot-4-starter:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="pro" framework="spring" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-pro-spring-boot-4-starter</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-pro-spring-boot-4-starter:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="oss" framework="quarkus" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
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
{{< /show-when >}}

{{< show-when edition="pro" framework="quarkus" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>quarkus-jobrunr-pro</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:quarkus-jobrunr-pro:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="oss" framework="micronaut" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-micronaut-feature</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
<!-- Pick one JSON library: Jackson (shown here), Gson, JSON-B -->
<dependency>
    <groupId>io.micronaut</groupId>
    <artifactId>micronaut-jackson-databind</artifactId>
</dependency>
<!-- ... -->
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <configuration>
        <annotationProcessorPaths>
            <!-- ... existing Micronaut processors ... -->
            <path>
                <groupId>org.jobrunr</groupId>
                <artifactId>jobrunr-micronaut-annotations</artifactId>
                <version>{{< param "JobRunrVersion" >}}</version>
            </path>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
annotationProcessor 'org.jobrunr:jobrunr-micronaut-annotations:{{< param "JobRunrVersion" >}}'
implementation 'org.jobrunr:jobrunr-micronaut-feature:{{< param "JobRunrVersion" >}}'
// Pick one JSON library: Jackson (shown here), Gson, JSON-B
implementation 'io.micronaut:micronaut-jackson-databind'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="pro" framework="micronaut" >}}
{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-pro-micronaut-feature</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
<!-- Pick one JSON library: Jackson (shown here), Gson, JSON-B -->
<dependency>
    <groupId>io.micronaut</groupId>
    <artifactId>micronaut-jackson-databind</artifactId>
</dependency>
<!-- ... -->
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <configuration>
        <annotationProcessorPaths>
            <!-- ... existing Micronaut processors ... -->
            <path>
                <groupId>org.jobrunr</groupId>
                <artifactId>jobrunr-pro-micronaut-annotations</artifactId>
                <version>{{< param "JobRunrVersion" >}}</version>
            </path>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
annotationProcessor 'org.jobrunr:jobrunr-pro-micronaut-annotations:{{< param "JobRunrVersion" >}}'
implementation 'org.jobrunr:jobrunr-pro-micronaut-feature:{{< param "JobRunrVersion" >}}'
// Pick one JSON library: Jackson (shown here), Gson, JSON-B
implementation 'io.micronaut:micronaut-jackson-databind'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="oss" language="kotlin" >}}
For Kotlin, add `jobrunr-kotlin-support` too. It is optional and adds Kotlin Serialization, Koin and Exposed support, see the [Kotlin guide]({{< ref "documentation/getting-started/kotlin" >}}):

{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-kotlin-support</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-kotlin-support:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="pro" language="kotlin" >}}
For Kotlin, add `jobrunr-pro-kotlin-support` too. It is optional and adds Kotlin Serialization, Koin and Exposed support, see the [Kotlin guide]({{< ref "documentation/getting-started/kotlin" >}}):

{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-pro-kotlin-support</artifactId>
    <version>{{< param "JobRunrVersion" >}}</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr-pro-kotlin-support:{{< param "JobRunrVersion" >}}'
```
{{< /codetab >}}
{{< /codetabs >}}
{{< /show-when >}}

{{< show-when edition="oss" framework="spring" >}}
> [!NOTE]
> On Spring Boot 3? Use `jobrunr-spring-boot-3-starter`. Spring Boot 2 is only supported in JobRunr Pro.
{{< /show-when >}}

{{< show-when edition="pro" framework="spring" >}}
> [!NOTE]
> On Spring Boot 3 or 2? Use `jobrunr-pro-spring-boot-3-starter` or `jobrunr-pro-spring-boot-2-starter`.
{{< /show-when >}}

{{< show-when framework="other" >}}
> [!NOTE]
> Using Grails, Play, Open Liberty or another framework? Add the core artifact above and wire JobRunr up with the Fluent API, see [Other JVM stacks]({{< ref "documentation/getting-started/other#integrating-jobrunr-in-other-jvm-frameworks" >}}).
{{< /show-when >}}

{{< show-when language="other" >}}
> [!NOTE]
> Using Scala, Groovy or another JVM language? JobRunr works with them too, see [Other JVM stacks]({{< ref "documentation/getting-started/other#scheduling-jobs-in-jvm-languages-other-than-java-and-kotlin-using-jobrunr" >}}).
{{< /show-when >}}

{{< /install-selector >}}

> [!NOTE]
> For JSON serialization library installation and configuration, see the [Serialization documentation]({{< ref "documentation/serialization" >}}). JobRunr supports Jackson 2, Jackson 3, Gson, JSON-B, and Kotlin Serialization.

> [!TIP]
> Using JobRunr Pro? For a more resilient and secure supply chain, we recommend a local or private Maven repository that caches the artifacts from our private repository. Sonatype Nexus, JFrog and Reposilite are a few tools that can do this. See our guide on [caching Maven artifacts with a local repository]({{< ref "guides/advanced/caching-maven-artifacts" >}}).

## Install your JobRunr Pro license key {.pro}

Your license file is active until the end of your current subscription period. You can monitor the license for expiration from the [JobRunr Pro Dashboard]({{< ref "documentation/dashboard/pro/advanced-dashboard" >}}), the health actuator of Spring Boot / Quarkus / Micronaut and the Micrometer metrics. See the [Observability]({{< ref "documentation/observability" >}}) documentation for more info.

The license is saved in the database and you can apply it in any of the following ways:

* An environment variable called `JOBRUNR_PRO_LICENSE` which is equal to the contents of the license key.
* Save the license key to your `src/main/resources` folder (don't forget to **ignore this file** in your source control system!)
* Upload the contents of the license key via the dashboard
* Set the license contents via a property in case you are using a framework like Spring Boot by setting `jobrunr.license-key` equal to the contents of the license key.

> [!TIP]
> Need more details about classes and methods? Check out the [JobRunr Pro JavaDocs](https://repo.jobrunr.io/javadoc/releases/org/jobrunr/jobrunr-pro/latest) for the complete API reference.

### Custom license key providers

For advanced scenarios, you can provide your own `LicenseKeyProvider` to dynamically retrieve license keys from custom sources like secret managers, databases, or remote services.

**When the provider is queried:**
1. On initialization when the background job server is initiated
2. Every 5 seconds when no license is available
3. Once per day during normal operation (master server only)

#### URL-based license keys

JobRunr provides a builtin `UrlLicenseKeyProvider`, it's automatically configured when you specify an HTTP, HTTPS, or file URL:

{{< codetabs category="config-style" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro
    .configure()
    // ...
    .useBackgroundJobServer(usingStandardBackgroundJobServerConfiguration()
        .andLicenseKeyProvider("https://example.com/license-key")
    )
    // ...
```
{{< /codetab >}}

{{< codetab label="Properties" >}}
```properties
jobrunr.license-key=https://example.com/license-key
```
{{< /codetab >}}

{{< codetab label="YAML" >}}
```yaml
jobrunr:
  license-key: https://example.com/license-key
```
{{< /codetab >}}
{{< /codetabs >}}

The allowed values are:
1. A JobRunr Pro license string
2. A valid HTTP(S) URL to fetch the license (e.g., `https://example.com/license-key`)
3. A file URI indicating the location of the license (e.g., `file://server/folder/license.key` or `file:./license.key`)

> [!NOTE]
> The `UrlLicenseKeyProvider` has a 5-second timeout by default. If retrieval fails, it returns `null` and retries according to the schedule above.

#### Custom provider implementation

For complete control, implement your own `LicenseKeyProvider`. You can configure it as below:

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro
    .configure()
    // ...
    .useBackgroundJobServer(usingStandardBackgroundJobServerConfiguration()
        .andLicenseKeyProvider(new MyCustomLicenseKeyProvider())
    )
    // ...
```
{{< /codetab >}}

{{< codetab label="Micronaut" >}}
```java
@Singleton
public LicenseKeyProvider licenseKeyProvider() {
    return new MyCustomLicenseKeyProvider();
}
```
{{< /codetab >}}

{{< codetab label="Quarkus" >}}
```java
@Produces
public LicenseKeyProvider licenseKeyProvider() {
    return new MyCustomLicenseKeyProvider();
}
```
{{< /codetab >}}

{{< codetab label="Spring" >}}
```java
@Bean
public LicenseKeyProvider licenseKeyProvider() {
    return new MyCustomLicenseKeyProvider();
}
```
{{< /codetab >}}
{{< /codetabs >}}
