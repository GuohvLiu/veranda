// 门户右栏那两块（最近更新、开源仓库）以前是手抄的，抄完就开始过期。
// 这里在构建前跑一次，从 GitHub 抓真东西写进 generated/feed.json，
// 抓不到就留着上一次的结果，别把页面抓空

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const sitesFile = resolve(root, "shared/sites.json");
const outFile = resolve(root, "portal/src/generated/feed.json");

// 仓库改过名的话只改 sites.json，这张表跟着走
const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Vue: "#41b883",
  Rust: "#dea584",
  CSS: "#563d7c",
  HTML: "#e34c26",
  Go: "#00add8",
  Python: "#3572a5"
};

const TOKEN = process.env.GITHUB_TOKEN ?? "";

async function getJson(url) {
  const res = await fetch(url, {
    headers: {
      accept: "application/vnd.github+json",
      "user-agent": "veranda-portal-build",
      ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {})
    }
  });

  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

const shortDate = (iso) => {
  const d = new Date(iso);
  return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// 提交标题只留第一行，长长的正文塞进门户那行会溢出。
// 顺手去掉 docs: / fix: 这种前缀和结尾那个 PR 号，门面上不必带着
const headline = (msg) =>
  String(msg ?? "")
    .split("\n")[0]
    .trim()
    .replace(/^(feat|fix|docs|chore|refactor|style|test|build|ci|perf)(\([^)]*\))?:\s*/i, "")
    .replace(/\s*\(#\d+\)$/, "");

async function main() {
  const sites = JSON.parse(await readFile(sitesFile, "utf8"));
  const wanted = sites.filter((s) => s.repo);

  const repos = [];
  const updates = [];

  for (const site of wanted) {
    try {
      const meta = await getJson(`https://api.github.com/repos/${site.repo}`);
      // 多拿几条，合并提交那种"Merge pull request #24"对门户读者没意义，跳过
      const commits = await getJson(`https://api.github.com/repos/${site.repo}/commits?per_page=6`);
      const head = commits.find((c) => !/^Merge\b/i.test(headline(c.commit.message))) ?? commits[0];

      repos.push({
        name: site.repo.replace("/", " / "),
        desc: meta.description ?? "",
        lang: meta.language ?? "",
        langColor: LANG_COLORS[meta.language] ?? "#8b8b8b",
        updated: shortDate(meta.pushed_at),
        state: meta.private ? "soon" : "public"
      });

      if (head) {
        updates.push({
          date: shortDate(head.commit.author.date),
          title: headline(head.commit.message),
          tag: site.id,
          // 排序用的，写文件时去掉
          at: head.commit.author.date
        });
      }
    } catch (err) {
      console.log(`跳过 ${site.repo}：${String(err)}`);
    }
  }

  updates.sort((a, b) => b.at.localeCompare(a.at));

  const feed = {
    // 抓取时间也写进去，页面上可以据此说这栏是什么时候抄的
    at: new Date().toISOString(),
    repos,
    // 排序用的 at 不进文件
    updates: updates.slice(0, 5).map((u) => ({ date: u.date, title: u.title, tag: u.tag }))
  };

  // 一条都没抓到就当这次没跑，别拿空表把上次的覆盖掉
  if (!feed.repos.length) {
    console.log("一条都没抓到，保留旧文件");
    return;
  }

  // 内容和上次一样就不动文件，免得每次构建都留一笔没意义的改动
  try {
    const old = JSON.parse(await readFile(outFile, "utf8"));
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (same(old.repos, feed.repos) && same(old.updates, feed.updates)) {
      console.log("跟上次一样，文件不动");
      return;
    }
  } catch {
    // 头一回跑，没有旧文件
  }

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, `${JSON.stringify(feed, null, 2)}\n`, "utf8");
  console.log(`写好了 ${feed.repos.length} 个仓库、${feed.updates.length} 条更新`);
}

await main();
