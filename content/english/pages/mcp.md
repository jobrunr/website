---
meta_title: "JobRunr MCP | Let your AI agent manage your background jobs"
title: "Let your AI agent manage your background jobs"
description: "JobRunr MCP lets Claude Code, Cursor, VS Code and any Model Context Protocol client see your failed jobs, group them by cause, and requeue them after your yes. The same server answers JobRunr questions from the live docs. Free for JobRunr open source."
aliases: ["/mcp"]
date: 2026-05-18
lastmod: 2026-12-03
image: /blog/mcp-server.webp
---

JobRunr MCP is one server, `https://mcp.jobrunr.io/mcp`, that gives your AI assistant two things:

- **The JobRunr docs, no login needed.** Your assistant searches the current `jobrunr.io` documentation instead of guessing, and links the page it used. Add the URL and you're done. **[Add the docs to your agent](#docs)**
- **Manage your own background jobs.** Add one dependency and one line of config, then ask Claude Code, Cursor or VS Code what is wrong with your jobs. It groups the failures by exception, shows you the stack trace, and requeues the whole group once you have fixed the cause and said yes. This part needs a free account (one JobRunr open source cluster). **[Connect your agent on mcp.jobrunr.io](https://mcp.jobrunr.io/?utm_source=jobrunr.io&utm_medium=website&utm_campaign=mcp-page#get-tokens)**

## Ask it about your jobs

In our demo shop the mail server goes down and 4 of 12 invoice jobs fail. Nobody has opened the dashboard yet. This is what the conversation with Claude Code looks like, shortened:

> **You:** What is wrong with my jobs?
>
> **Agent:** Four invoice emails failed, and they all failed for the same reason: `java.net.SocketTimeoutException: Read timed out` talking to `smtp.example.com:587`. Nothing else is wrong, the cluster is otherwise healthy.
>
> **You:** The mail server is back up. Requeue them.
>
> **Agent:** I ran a dry run first. Nothing has been requeued yet. All 4 jobs are still FAILED and can be requeued, with none skipped. Confirm and I'll run it.
>
> **You:** Yes. Did the invoices go out now?
>
> **Agent:** All 4 requeued jobs succeeded. That means all 12 invoice jobs have now succeeded.

Two questions and one yes. The same works for recurring jobs: ask which ones you have and when they run next, or run the nightly report now without touching its schedule.

[See the full demo on mcp.jobrunr.io](https://mcp.jobrunr.io/?utm_source=jobrunr.io&utm_medium=website&utm_campaign=mcp-page#demo)

## Connect your application

**1. Sign up** on [mcp.jobrunr.io](https://mcp.jobrunr.io/?utm_source=jobrunr.io&utm_medium=website&utm_campaign=mcp-page#get-tokens) and confirm your email. You get a connector token (for your application) and an agent token (for your MCP client).

**2. Add the plugin.** It needs Java 17 and JobRunr 8.5.0 or later.

{{< codetabs category="dependency" label="Build tool" >}}
{{< codetab label="Maven" >}}
```xml
<dependency>
    <groupId>org.jobrunr</groupId>
    <artifactId>jobrunr-mcp</artifactId>
    <version>1.0.0-beta.1</version>
</dependency>
```
{{< /codetab >}}
{{< codetab label="Gradle" >}}
```groovy
implementation("org.jobrunr:jobrunr-mcp:1.0.0-beta.1")
```
{{< /codetab >}}
{{< /codetabs >}}

**3. Give it your connector token.** The JobRunr dashboard does not have to run.

{{< codetabs category="framework" >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.dashboard.mcp.token=jrc_read_...
```
{{< /codetab >}}
{{< codetab label="Fluent API" >}}
```java
// next to JobRunr.configure()...initialize(), with the same storageProvider
new JobRunrMcpConnector("jrc_read_...", storageProvider).start();
```
{{< /codetab >}}
{{< /codetabs >}}

**4. Add the agent token to your MCP client.** Same URL as the docs server, plus one header. Your account page gives you the exact snippet with your token filled in.

```bash
claude mcp add --transport http jobrunr https://mcp.jobrunr.io/mcp \
  --header "Authorization: Bearer jra_..."
```

This server includes the docs tools, so it replaces the `jobrunr-docs` server if you added that one before.

Your application opens an outbound connection to `mcp.jobrunr.io`, and your agent talks to the same place with its own token. There is no inbound port to open, and job processing never depends on the hub: if it is down, your jobs keep running.

## You stay in charge

- **Read-only unless you choose otherwise.** The connector token decides. With a read-only token your agent can look at every job and change none of them. Requeue, delete and trigger need a token you created with operate access.
- **A dry run before every bulk action.** `requeue_jobs` first returns a preview with the exact jobs. Your agent shows it to you, and nothing is requeued until you say yes.
- **Start on a test environment.** Job names and parameter values are sent as they are stored. Try it first where the job data is safe to share with your agent.

## Plans

- **JobRunr open source:** free for one cluster with up to two nodes.
- **JobRunr Pro:** unlimited nodes and clusters. Your agent picks the cluster with `list_clusters`, and `search_jobs` searches across all states.

## JobRunr docs, no login needed {#docs}

Just want your assistant to stop inventing JobRunr APIs? Add the server without a token or account. It searches the docs as a hybrid index (BM25 plus ONNX MiniLM embeddings) and rebuilds on every `jobrunr.io` deploy.

{{< codetabs category="ide" label="IDE" >}}
{{< codetab label="Claude Code" type="claude-code" >}}
```bash
claude mcp add --transport http jobrunr-docs https://mcp.jobrunr.io/mcp
```

Restart Claude Code, then `/mcp` to confirm. Ask it anything about JobRunr and `search_jobrunr_docs` fires on its own.
{{< /codetab >}}
{{< codetab label="Cursor" type="cursor" >}}
Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "jobrunr-docs": {
      "url": "https://mcp.jobrunr.io/mcp"
    }
  }
}
```

Restart Cursor. The JobRunr tools appear under Settings → MCP.
{{< /codetab >}}
{{< codetab label="VS Code / Windsurf" type="vscode" >}}
Same URL, whichever MCP config UI your client exposes:

```
https://mcp.jobrunr.io/mcp
```

A one-line `url` entry is usually enough. Restart after saving.
{{< /codetab >}}
{{< codetab label="Other / debugging" type="other" >}}
For any other MCP client, or to inspect the JSON-RPC traffic:

```bash
npx @modelcontextprotocol/inspector --cli https://mcp.jobrunr.io/mcp --transport http --method tools/list
```

Drop the `--cli` flags for the browser UI: transport **Streamable HTTP**, URL **`https://mcp.jobrunr.io/mcp`**, click Connect. You'll see the tools, their schemas, and can call them by hand.
{{< /codetab >}}
{{< /codetabs >}}

## All tools

**Your jobs** (with an agent token):

| Tool | What it does |
|---|---|
| `get_cluster_overview` | Health in one call: JobRunr version, job counts per state, servers, recurring jobs and open problems. |
| `triage_failed_jobs` | Groups failed jobs by job signature and exception, biggest group first, with the job ids per group. |
| `list_jobs` / `get_job` | Jobs in one state, or the full details of one job: state history, complete stack traces and dashboard log lines. |
| `list_recurring_jobs` | Recurring jobs with their schedule, time zone and next run. |
| `list_servers` | Background job servers with worker count, heartbeat, CPU load and memory. |
| `get_problems` | The problems the JobRunr dashboard currently reports. |
| `list_clusters` | The clusters connected to your account. |
| `search_jobs` | Search jobs across all states by name, label and exception text (JobRunr Pro). |
| `requeue_jobs` | Requeue up to 100 jobs: dry run with a preview first, then your yes. Operate access. |
| `requeue_job` / `delete_job` | Requeue or delete one job. Operate access. |
| `trigger_recurring_job` | Run a recurring job now, outside its schedule. Operate access. |
| `dismiss_problem` | Dismiss a problem shown in the dashboard. Operate access. |

**The docs** (no login needed):

| Tool | What it does |
|---|---|
| `search_jobrunr_docs` | Hybrid BM25 + semantic search. Returns ranked pages with title, URL, section, tier (`oss` or `pro`), and a highlighted snippet. |
| `fetch_jobrunr_doc` | Full markdown for one page. Useful when the assistant needs to quote something verbatim. |
| `list_jobrunr_doc_sections` | Grouped TOC for browsing before searching. |
| `request_jobrunr_pro_trial` | If a Pro feature comes up, your agent can request a free trial for you. It asks for your work email and company first. Nothing fires until you say go. |

The docs tools don't generate answers. They surface the relevant pages and let your assistant put the answer together.

## Health

```bash
curl https://mcp.jobrunr.io/actuator/health
# {"status":"UP",...}
```

No MCP client? Drop [`/llms.txt`](/llms.txt) into any LLM context. Same docs, curated as a link index.

## Source

The server is open source: [github.com/jobrunr/docs-mcp-server](https://github.com/jobrunr/docs-mcp-server). Issues and PRs welcome.
