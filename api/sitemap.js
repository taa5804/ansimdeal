"use strict";

const SUPABASE_URL = "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SUPABASE_KEY = "sb_publishable_RZBX7u1v8MLBCfEJT0-eRg_jPcIulG2";
const ROWS_PER_SITEMAP = 2000;
const MART_SITEMAP_COUNT = 6;

const WOORI_PAGES_LIST = [
  // [1순위] 우리아파트 안심거래 & 공인중개사 매물등록방 (priority: 1.0)
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/home", priority: "1.0", changefreq: "daily" },
  { path: "/broker-landing", priority: "1.0", changefreq: "daily" },
  { path: "/broker-guide", priority: "1.0", changefreq: "daily" },
  { path: "/broker-signup", priority: "1.0", changefreq: "daily" },
  { path: "/apt", priority: "1.0", changefreq: "daily" },
  { path: "/map", priority: "1.0", changefreq: "daily" },
  { path: "/check", priority: "1.0", changefreq: "daily" },
  { path: "/price", priority: "0.98", changefreq: "daily" },
  { path: "/request", priority: "0.98", changefreq: "daily" },
  { path: "/broker-buyer", priority: "0.96", changefreq: "weekly" },
  { path: "/broker-customer", priority: "0.96", changefreq: "weekly" },
  { path: "/broker-local", priority: "0.96", changefreq: "weekly" },
  { path: "/broker-proposal", priority: "0.96", changefreq: "weekly" },
  { path: "/broker-sales", priority: "0.96", changefreq: "weekly" },
  { path: "/apt-buy", priority: "0.95", changefreq: "weekly" },
  { path: "/apt-jeonse", priority: "0.95", changefreq: "weekly" },
  { path: "/apt-monthly", priority: "0.95", changefreq: "weekly" },
  { path: "/apt-find", priority: "0.95", changefreq: "weekly" },
  { path: "/apt-condition", priority: "0.95", changefreq: "weekly" },

  // [2순위] 점포·상가 안심딜 & 상권분석 지도 (priority: 0.92)
  { path: "/tools-center", priority: "0.92", changefreq: "daily" },

  // [3순위] 알라딘맘콕 분양·미분양 매칭 플랫폼 (priority: 0.85)
  { path: "/sale-detail", priority: "0.95", changefreq: "daily" },

  // [4순위] 동네마트 플랫폼 (priority: 0.75)
  { path: "/mart", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-price", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-landing", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-sales", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-store", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-customer", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-promotion", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-cost", priority: "0.2", changefreq: "monthly" },
  { path: "/mart-db", priority: "0.2", changefreq: "monthly" },
  { path: "/app-install", priority: "0.70", changefreq: "weekly" }
];

const ANSIM_PAGES_LIST = [
  // 안심딜 고유 상가·점포 안심거래 핵심 페이지
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/home", priority: "1.0", changefreq: "daily" },
  { path: "/tools-center", priority: "0.95", changefreq: "daily" },
  { path: "/request", priority: "0.95", changefreq: "daily" },
  { path: "/broker-landing", priority: "0.95", changefreq: "daily" },
  { path: "/broker-guide", priority: "0.90", changefreq: "weekly" },
  { path: "/broker-signup", priority: "0.90", changefreq: "weekly" },
  { path: "/broker-proposal", priority: "0.90", changefreq: "weekly" },
  { path: "/app-install", priority: "0.80", changefreq: "weekly" }
];

module.exports = async function handler(req, res) {
  if (req.query && req.query.naver) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send("naver-site-verification: naver" + String(req.query.naver).replace(/\.html$/i, "") + ".html");
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).send("Method Not Allowed");
  }

  // 매일 자동 강제수집(IndexNow) 크론: /api/sitemap?cron=indexnow
  if (req.query && req.query.cron === "indexnow") {
    try {
      const INDEXNOW_HOST = "www.ansimdeal.com";
      const INDEXNOW_KEY = "fc1e3ad82010475381daf9846e627fdd";
      const INDEXNOW_KEY_LOCATION = "https://www.ansimdeal.com/fc1e3ad82010475381daf9846e627fdd.txt";

      const coreUrls = ANSIM_PAGES_LIST.map(function(item) {
        return "https://www.ansimdeal.com" + item.path;
      });

      const batchNum = Math.max(1, Math.min(5, Number(req.query.batch) || 1));
      const batchMap = {
        1: [
          "https://www.ansimdeal.com/store-sitemap.xml",
          "https://www.ansimdeal.com/broker-sitemap.xml"
        ],
        2: [
          "https://www.ansimdeal.com/sitemaps/stores-1.xml",
          "https://www.ansimdeal.com/sitemaps/stores-2.xml",
          "https://www.ansimdeal.com/sitemaps/stores-3.xml",
          "https://www.ansimdeal.com/sitemaps/stores-4.xml"
        ],
        3: [
          "https://www.ansimdeal.com/sitemaps/stores-5.xml",
          "https://www.ansimdeal.com/sitemaps/stores-6.xml",
          "https://www.ansimdeal.com/sitemaps/stores-7.xml",
          "https://www.ansimdeal.com/sitemaps/stores-8.xml"
        ],
        4: [
          "https://www.ansimdeal.com/sitemaps/stores-9.xml",
          "https://www.ansimdeal.com/sitemaps/stores-10.xml",
          "https://www.ansimdeal.com/sitemaps/stores-11.xml",
          "https://www.ansimdeal.com/sitemaps/stores-12.xml"
        ],
        5: [
          "https://www.ansimdeal.com/sitemaps/stores-13.xml",
          "https://www.ansimdeal.com/sitemaps/stores-14.xml",
          "https://www.ansimdeal.com/sitemaps/stores-15.xml",
          "https://www.ansimdeal.com/sitemaps/stores-16.xml"
        ]
      };
      let storeUrls = [];
      const smTargets = batchMap[batchNum] || batchMap[1];
      for (const smUrl of smTargets) {
        try {
          const smRes = await fetch(smUrl, { headers: { "User-Agent": "AnsimdealAutoIndexNow/1.0" } });
          if (smRes.ok) {
            const xmlText = await smRes.text();
            const matches = xmlText.match(/<loc>(https:\/\/www\.ansimdeal\.com\/[^<]+)<\/loc>/g) || [];
            for (const m of matches) {
              storeUrls.push(m.replace(/^<loc>|<\/loc>$/g, "").replace(/&amp;/g, "&"));
            }
          }
        } catch (e) {
          console.error("AUTO INDEXNOW SITEMAP FETCH ERR:", smUrl, e);
        }
      }

      const urlList = Array.from(new Set(coreUrls.concat(storeUrls))).slice(0, 10000);
      const bodyJson = JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: urlList
      });

      const endpoints = [
        { name: "naver", url: "https://searchadvisor.naver.com/indexnow" },
        { name: "indexnow", url: "https://api.indexnow.org/indexnow" },
        { name: "bing", url: "https://www.bing.com/indexnow" }
      ];

      const results = {};
      await Promise.all(endpoints.map(async function(ep) {
        try {
          const r = await fetch(ep.url, {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: bodyJson
          });
          results[ep.name] = r.status;
        } catch (err) {
          results[ep.name] = "ERR:" + (err && err.message ? err.message : "unknown");
        }
      }));

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        ok: results.naver === 200 || results.naver === 202 || results.indexnow === 200 || results.indexnow === 202,
        host: INDEXNOW_HOST,
        submitted: urlList.length,
        results: results,
        ranAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("AUTO INDEXNOW CRON ERROR:", error);
      return res.status(500).json({ ok: false, error: error.message || "cron failed" });
    }
  }


  const rawHost = (req && req.headers && req.headers.host) ? String(req.headers.host).toLowerCase() : "";
  const isAnsim = rawHost.includes("ansimdeal.com");
  const isMartDomain = rawHost.includes("wooriapt.ai.kr");
  const reqHost = isAnsim ? "www.ansimdeal.com" : isMartDomain ? "wooriapt.ai.kr" : "www.wooriapt.app";
  const SITE_ORIGIN = "https://" + reqHost;
  const lastmod = isAnsim ? "2026-11-29" : new Date().toISOString().split("T")[0];

  if (req.query && req.query.mode === "pages") {
    const list = isAnsim ? ANSIM_PAGES_LIST : WOORI_PAGES_LIST;
    let urlItems = "";
    for (const item of list) {
      const escapedLoc = (SITE_ORIGIN + item.path).replace(/&/g, "&amp;");
      urlItems +=
        "  <url>\n" +
        "    <loc>" + escapedLoc + "</loc>\n" +
        "    <lastmod>" + lastmod + "</lastmod>\n" +
        "    <changefreq>" + item.changefreq + "</changefreq>\n" +
        "    <priority>" + item.priority + "</priority>\n" +
        "  </url>\n";
    }
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");
    return res.status(200).send(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urlItems +
      '</urlset>'
    );
  }

  try {
    let totalCount = 21437;
    try {
      const response = await fetch(
        SUPABASE_URL + "/rest/v1/safe_apartments?select=%EB%8B%A8%EC%A7%80%EB%AA%85&limit=1",
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: "Bearer " + SUPABASE_KEY,
            Prefer: "count=exact"
          }
        }
      );
      if (response.ok) {
        const contentRange = response.headers.get("content-range") || "";
        const parsed = Number(contentRange.split("/").pop());
        if (parsed > 0) totalCount = parsed;
      }
    } catch (_) {}

    const pages = Math.max(1, Math.ceil(totalCount / ROWS_PER_SITEMAP));

    // 노출 순위: 1순위 안심거래·부동산업자 -> 2순위 안심딜 -> 3순위 알라딘맘콕(pages-sitemap 내 포함) -> 4순위 마트
        let sitemapUrls = [];

    if (isAnsim) {
      // 안심딜 전국 상가·점포(33,187) + 전국 동별 상가 전문 부동산 DB(5,068) = 총 38,264페이지 그물망
      sitemapUrls = [
        SITE_ORIGIN + "/pages-sitemap.xml",
        SITE_ORIGIN + "/broker-sitemap.xml",
        SITE_ORIGIN + "/store-sitemap.xml"
      ];
      for (let sp = 1; sp <= 16; sp += 1) {
        sitemapUrls.push(SITE_ORIGIN + "/sitemaps/stores-" + sp + ".xml");
      }
    } else if (isMartDomain) {
      sitemapUrls = [
        SITE_ORIGIN + "/pages-sitemap.xml"
      ];
      for (let m = 1; m <= MART_SITEMAP_COUNT; m += 1) {
        sitemapUrls.push(SITE_ORIGIN + "/sitemaps/marts-" + m + ".xml");
      }
    } else {
      // 우리아파트 메인 도메인
      sitemapUrls = [
        SITE_ORIGIN + "/pages-sitemap.xml",
        SITE_ORIGIN + "/broker-sitemap.xml"
      ];
      for (let page = 1; page <= pages; page += 1) {
        sitemapUrls.push(SITE_ORIGIN + "/sitemaps/apartments-" + page + ".xml");
      }
      sitemapUrls.push(SITE_ORIGIN + "/store-sitemap.xml");
      for (let m = 1; m <= MART_SITEMAP_COUNT; m += 1) {
        sitemapUrls.push(SITE_ORIGIN + "/sitemaps/marts-" + m + ".xml");
      }
    }

    const sitemapItems = sitemapUrls
      .map(function(loc) {
        return (
          "  <sitemap>\n" +
          "    <loc>" + loc + "</loc>\n" +
          "    <lastmod>" + lastmod + "</lastmod>\n" +
          "  </sitemap>"
        );
      })
      .join("\n");

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");

    return res.status(200).send(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      sitemapItems + "\n" +
      "</sitemapindex>"
    );
  } catch (error) {
    console.error("SITEMAP INDEX ERROR:", error);
    return res.status(500).send("Sitemap error");
  }
};
