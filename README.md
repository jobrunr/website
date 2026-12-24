# This is the website for JobRunr.

If you see a typo, do not hesitate to create a pull request.

## How to run locally

### Prerequisites

1. Install hugo: https://gohugo.io/installation/
2. Install go: https://go.dev/dl/
3. Install Node.js: https://nodejs.org/en/download (or use `nvm` https://github.com/nvm-sh/nvm)

### Project setup

Run the following to setup the project:
```sh
npm run project-setup
```

### Run the project locally

1. Install required modules

```sh
npm i
```

2. Start local server


```sh
hugo server -D
```

> `-D` allows to see draft articles

3. Build with pagefind (you need this at least once for search to work locally)

```
npx -y pagefind --site public
```

### Theme

This project uses the hugo fortify theme. You can find its documentation at https://docs.gethugothemes.com/fortify/.

### JobRunr Extensions

We've extended the fortify theme with a few shortcodes of our own.

#### Sidebar menu

This is currently used on the documentation pages. It supports up to 3 levels of nesting.

##### Usage
The menu type in the front-matter needs to be `sidebar`.

Example:
```yaml
menu: 
  sidebar:
    identifier: faq
    name: FAQ
    weight: 95
```

#### Pro badges

Pages and headings about JobRunr Pro features get a badge. Blue is Pro, orange is Enterprise.

##### Pages

Set `plan` in the front matter to any key from `data/badges.yaml`, or a list to show several. Each badge appears at the top of the page and, in its compact form, in the sidebar menu next to the page name.

```yaml
plan: "pro"             # or "enterprise" (alias for "pro-enterprise"), or "wip"
```

```yaml
plan: ["pro", "wip"]    # combine labels
```

The `pro` badge is hidden inside the JobRunr Pro section (every page there is Pro); other badges are always shown. A page also gets the Pro trial call-to-action when its `plan` contains `pro` or `enterprise`.

`data/badges.yaml` keys and the legacy aliases `enterprise` (Pro Enterprise) and `professional` (Pro) are accepted anywhere a badge is referenced: the `plan` front matter, a heading class, and the `version` attribute of the `badge` shortcode. Aliases are resolved in `layouts/partials/badge-key.html`.

##### Headings

Add a badge's class as a heading attribute. Badges are defined in `data/badges.yaml`, keyed by the attribute class. Don't put the `badge` shortcode in a heading: it leaks a placeholder into the heading anchor and can't be shown in the table of contents.

```markdown
### Find the Job Behind a Slowdown With Job Analytics {.pro}
### Multi-Cluster Dashboard {.pro-enterprise}
#### Something We Are Still Building {.wip}
#### Job Timings {#job-timings .pro}
### Circuit Breakers {.pro .wip}
```

Use a single attribute block to combine badges (`{.pro .wip}`). Separate blocks (`{.pro} {.wip}`) do not work: Markdown only parses the last block, so the first one leaks into the heading text and anchor.

The heading gets the full badge and its table of contents entry gets the compact badge.

To add a badge, add an entry to `data/badges.yaml` (`label` for the heading badge, `short`/`title` for the compact one, `color` for the background) and use `{.your-key}` on a heading. No CSS is needed: `color` is either a CSS color string or a two-item list for a gradient, e.g. `color: "#64748b"` or `color: ["#64748b", "#475569"]`. Badges without a `color` fall back to the default blue in `themes/fortify-hugo/assets/css/extension.css`.

How it works:
- `layouts/partials/badge-key.html` maps a key or legacy alias to its canonical `data/badges.yaml` key. `layouts/partials/plan-keys.html` normalizes a page's `plan` (single key or list, aliases included, deduped) into canonical keys.
- `layouts/partials/page-badges.html` resolves those keys to descriptors and applies the Pro-section rule.
- `layouts/partials/page-header-badges.html` renders the page-top badges and the Pagefind tier tag; used by `documentation/single.html` and `documentation/list.html`.
- `layouts/_markup/render-heading.html` resolves the class via `layouts/partials/badge-descriptor.html`, renders the heading badge and records the anchor in `page.Store` (`headingBadges`).
- `themes/fortify-hugo/layouts/partials/documentation/toc-list.html` reads `headingBadges` to badge the matching entries.
- `layouts/partials/heading-badge.html` is the full badge. `layouts/partials/tier-badge-sm.html` is the compact one, shared by the sidebar and the table of contents. `layouts/partials/badge-style.html` turns the descriptor's `color` into the inline background for both. The `badge` shortcode uses the same descriptor, so its color comes from `data/badges.yaml` too.

#### Code tabs

Display code examples in multiple formats with synchronized tabs across the page.

##### Features

- **Global sync**: Clicking one tab activates all matching tabs on the page
- **Persistence**: Remembers user preferences per category using localStorage
- **Keyboard navigation**: Arrow keys, Home, and End for accessibility
- **ARIA compliant**: Full accessibility support with proper roles and keyboard interaction

##### Usage

Basic example with auto-generated tab types:

````markdown
{{< codetabs category="dependency" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr</artifactId>
    <version>${jobrunr.version}</version>
</dependency>
```
{{< /codetab >}}

{{< codetab label="Gradle" >}}
```groovy
implementation 'org.jobrunr:jobrunr:${jobrunr.version}'
```
{{< /codetab >}}
{{< /codetabs >}}
````

##### Parameters

**`codetabs` shortcode:**
- `category` (optional): Category for syncing tabs across page. If omitted, auto-generates from sorted tab types. Must be one of the allowed categories in `params.codetabs.allowedCategories`. Specifying the `category` is highly recommended.
- `label` (optional): ARIA label for the tablist. Defaults to "Code examples".

**`codetab` shortcode:**
- `label` (required): Display text for the tab button.
- `type` (optional): Unique identifier for the tab. Auto-generated from label using `urlize` if not provided.

##### Best Practices

- Use explicit `category` for common patterns (dependency, framework, etc.) to ensure tabs sync correctly
- Each `codetab` must have a unique `label` within its parent `codetabs`
- Minimum 2 tabs required per `codetabs` block
- Tab content supports full Markdown formatting


#### Code annotations (conum)

Annotate specific lines in a code block with numbered badges, then explain them in a legend below. The badges are not included when the user copies the code.

##### Usage

Place `{{< conum N >}}` inline in the code block next to the line you want to call out, then follow the block with a `{{< conum-legend >}}` containing a matching ordered list:

````markdown
```java
JobRunr.configure() {{< conum 1 >}}
    .useStorageProvider(new InMemoryStorageProvider())
    .useBackgroundJobServer()
    .initialize();

BackgroundJob.enqueue(() -> myService.doWork()); {{< conum 2 >}}
```

{{< conum-legend >}}
1. Configure and start JobRunr: sets up storage and the background job server.
2. Enqueue a fire-and-forget job: executed as soon as a worker is free.
{{< /conum-legend >}}
````

##### Notes

- Numbers in the legend are styled automatically via CSS counters — write a plain ordered list inside `{{< conum-legend >}}`.
- Badge numbers are rendered via CSS `::before` and are excluded from clipboard copy.

#### Alerts

Highlight important information using GitHub-style alert syntax.

##### Usage

```markdown
> [!NOTE]
> Useful information that users should know.

> [!TIP]
> Helpful advice for better results.

> [!IMPORTANT]
> Key information users need to know.

> [!WARNING]
> Urgent info requiring attention.

> [!CAUTION]
> Potential risks or destructive actions.

> [!PRO]
> JobRunr Pro features.
```

##### Custom Titles

```markdown
> [!NOTE] Version Requirement
> All servers must run the same code version.
```

##### Callouts

```markdown
> [!TIP] Pro Tip
```

##### Available Types

- **NOTE** - General information
- **TIP** - Helpful suggestions
- **IMPORTANT** - Critical information
- **WARNING** - Caution required
- **CAUTION** - Dangerous operations
- **PRO** - Premium features

#### Reading time
Reading time is shown by default on all documentation pages and guides, if you want to disable this, simply set the `hideReadingTime` property to true in the frontmatter. 
