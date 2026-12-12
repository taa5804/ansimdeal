"use strict";

const SUPABASE_URL = "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SUPABASE_KEY = "sb_publishable_RZBX7u1v8MLBCfEJT0-eRg_jPcIulG2";
const ROWS_PER_SITEMAP = 2000;
const MART_SITEMAP_COUNT = 6;

const WOORI_PAGES_LIST = [
  // [1순위] 우리아파트 안심거래 & 공인중개사 매물등록방 (priority: 1.0)
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/home", priority: "1.0", changefreq: "daily" },
  { path: "/store-directory", priority: "0.95", changefreq: "daily" },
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

      const explicitBatch = req.query.batch ? Math.max(1, Math.min(5, Number(req.query.batch))) : 0;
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
      let storeUrls = []; // replaced
      const batchIds = explicitBatch ? [explicitBatch] : [1, 2, 3, 4, 5];
      const endpoints = [
        { name: "naver", url: "https://searchadvisor.naver.com/indexnow" },
        { name: "indexnow", url: "https://api.indexnow.org/indexnow" },
        { name: "bing", url: "https://www.bing.com/indexnow" }
      ];

      let totalSubmitted = 0;
      const batchResults = [];
      for (const bid of batchIds) {
        let bUrls = [];
        const smTargets = batchMap[bid] || [];
        await Promise.all(smTargets.map(async function(smUrl) {
          try {
            const smRes = await fetch(smUrl, { headers: { "User-Agent": "AnsimdealAutoIndexNow/1.0" } });
            if (smRes.ok) {
              const xmlText = await smRes.text();
              const matches = xmlText.match(/<loc>(https:\/\/www\.ansimdeal\.com\/[^<]+)<\/loc>/g) || [];
              for (const m of matches) {
                bUrls.push(m.replace(/^<loc>|<\/loc>$/g, "").replace(/&amp;/g, "&"));
              }
            }
          } catch (e) {
            console.error("AUTO INDEXNOW SITEMAP FETCH ERR:", smUrl, e);
          }
        }));

        const baseForBatch = bid === 1 ? coreUrls.concat(bUrls) : bUrls;
        const urlList = Array.from(new Set(baseForBatch)).slice(0, 10000);
        if (!urlList.length) continue;
        totalSubmitted += urlList.length;

        const bodyJson = JSON.stringify({
          host: INDEXNOW_HOST,
          key: INDEXNOW_KEY,
          keyLocation: INDEXNOW_KEY_LOCATION,
          urlList: urlList
        });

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
        batchResults.push({ batch: bid, submitted: urlList.length, results });
      }

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        ok: batchResults.some(b => b.results.naver === 200 || b.results.naver === 202),
        host: INDEXNOW_HOST,
        submitted: totalSubmitted,
        batches: batchResults,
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
  const lastmod = isAnsim ? "2026-12-12" : new Date().toISOString().split("T")[0];

  if (req.query && req.query.mode === "rss") {
    const pubDate = new Date(Date.UTC(2026, 11, 12, 0, 0, 0)).toUTCString();
    const rssList = [
      { path: "/", title: "안심딜 - 상가·점포 임대·월세·직거래 | 복비 50% 반값 정찰제", desc: "상가·점포 임대·월세·권리금 양도양수 복비 50% 반값 정찰제 및 300m 상권분석 지도." },
      { path: "/home", title: "안심딜 상가·점포 안심거래 매칭 · 권리금 보호", desc: "상가·점포 전월세 임차 거래비용 50% 절감 및 권리사기 예방 안심 매칭." },
      { path: "/tools-center", title: "반경 300m 상권분석 지도 & 전기·수도·가스 입주연결·해지정산 매칭기", desc: "소상공인 300m 상권분석 지도 및 상가 퇴실·입주 공과금 자동정산." },
      { path: "/request", title: "상가·점포 임차 신청 | 안심딜 상가·점포 안심거래", desc: "희망 상권·업종·예산 등록 시 상가 복비 50% 반값 맞춤 매칭." },
      { path: "/broker-landing", title: "상가·점포 공인중개사 매칭 플랫폼 | 안심딜", desc: "상가·점포 전문 공인중개사 무료 매물 등록 및 실임차인 1:1 매칭." },
      { path: "/broker-guide", title: "안심거래 이용안내 | 안심딜 상가·점포 안심거래", desc: "상가 임대차 권리금 보호 및 복비 50% 안심계약 이용 가이드." },
      { path: "/store-search/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C/%EA%B0%95%EB%82%A8%EA%B5%AC/%EC%97%AD%EC%82%BC%EB%8F%99", title: "서울 강남구 역삼동 상가 임대·월세·권리금 직거래 | 복비 50% 반값 - 안심딜", desc: "강남구 역삼동 상가·점포 임대차 및 권리금 양도양수 복비 50% 절감." },
      { path: "/store-search/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C/%EC%84%B1%EB%8F%99%EA%B5%AC/%EC%84%B1%EC%88%98%EB%8F%991%EA%B0%80", title: "서울 성동구 성수동 상가 임대·월세·권리금 직거래 | 복비 50% 반값 - 안심딜", desc: "성수동 카페·음식점·로드샵 상가 임대 및 권리금 보호 안심 매칭." },
      { path: "/store-search/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C/%EB%A7%88%ED%8F%AC%EA%B5%AC/%EC%84%9C%EA%B5%90%EB%8F%99", title: "서울 마포구 서교동(홍대) 상가 임대·월세·권리금 직거래 | 복비 50% 반값 - 안심딜", desc: "홍대·서교동 핵심 상권 상가 임대 및 권리금 양도양수 복비 50% 반값." },
      { path: "/store-search/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C/%EC%A4%91%EA%B5%AC/%EC%9D%84%EC%A7%80%EB%A1%9C1%EA%B0%80/%EC%B9%B4%ED%8E%98", title: "서울 중구 을지로1가 카페 상가 임대·권리금 직거래 | 복비 50% 반값 - 안심딜", desc: "을지로1가 카페·커피전문점 상가 임대 및 권리금 보호 안심계약." }
    ];
    const escXml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
    let itemsXml = "";
    for (const it of rssList) {
      const link = escXml(SITE_ORIGIN + it.path);
      itemsXml += `  <item>\n    <title>${escXml(it.title)}</title>\n    <link>${link}</link>\n    <guid isPermaLink="true">${link}</guid>\n    <description>${escXml(it.desc)}</description>\n    <pubDate>${pubDate}</pubDate>\n  </item>\n`;
    }
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).send(
      '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n' +
      '  <title>안심딜 - 상가·점포 안심거래</title>\n' +
      `  <link>${SITE_ORIGIN}/</link>\n` +
      '  <description>상가·점포 임대·월세·권리금 복비 50% 반값 정찰제 및 300m 상권분석 플랫폼</description>\n' +
      '  <language>ko</language>\n' +
      `  <lastBuildDate>${pubDate}</lastBuildDate>\n` +
      itemsXml +
      '</channel>\n</rss>'
    );
  }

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
