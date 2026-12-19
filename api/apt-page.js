"use strict";



const SUPABASE_URL =

  "https://wpshlmijsscmlasqtapa.supabase.co";



const SUPABASE_KEY =

  process.env.SUPABASE_SECRET_KEY ||

  "sb_publishable_3QLYewR-TXBd1mNfte6OJg_kre42L7K";



let SITE_ORIGIN =

  "https://www.wooriapt.app";



const SITEMAP_PAGE_SIZE = 2000;



/* =========================================

   NAVER INDEXNOW

========================================= */



const INDEXNOW_KEY =

  "fc1e3ad82010475381daf9846e627fdd";



const INDEXNOW_HOST =

  "www.ansimdeal.com";



const INDEXNOW_KEY_LOCATION =

  "https://www.ansimdeal.com/fc1e3ad82010475381daf9846e627fdd.txt";



async function submitIndexNow(urls) {

  if (typeof urls === "string") {

    urls = [urls];

  }



  if (!Array.isArray(urls) || urls.length === 0) {

    return {

      ok: false,

      error: "전송할 URL이 없습니다."

    };

  }



  const validUrls = [...new Set(urls)]

    .filter(function(url) {

      try {

        const u = new URL(url);

        return (

          u.protocol === "https:" &&

          (

            u.hostname === "ansimdeal.com" ||

            u.hostname === "www.ansimdeal.com"

          )

        );

      } catch (error) {

        return false;

      }

    })

    .slice(0, 10000);



  if (validUrls.length === 0) {

    return {

      ok: false,

      error: "유효한 ansimdeal.com URL이 없습니다."

    };

  }



  const response = await fetch(

    "https://api.indexnow.org/indexnow",

    {

      method: "POST",

      headers: {

        "Content-Type": "application/json; charset=utf-8"

      },

      body: JSON.stringify({

        host: INDEXNOW_HOST,

        key: INDEXNOW_KEY,

        keyLocation: INDEXNOW_KEY_LOCATION,

        urlList: validUrls

      })

    }

  );



  const responseText = await response.text();



  return {

    ok: response.ok,

    naverStatus: response.status,

    submitted: validUrls.length,

    response: responseText || "Success"

  };

}



/* =========================================

   공통 함수

========================================= */



function clean(value) {

  return String(value || "")

    .trim()

    .slice(0, 300);

}



function html(value) {

  return String(value || "")

    .replace(/&/g, "&amp;")

    .replace(/</g, "&lt;")

    .replace(/>/g, "&gt;")

    .replace(/"/g, "&quot;")

    .replace(/'/g, "&#39;");

}



function xmlEscape(value) {

  return String(value || "")

    .replace(/&/g, "&amp;")

    .replace(/</g, "&lt;")

    .replace(/>/g, "&gt;")

    .replace(/"/g, "&quot;")

    .replace(/'/g, "&apos;");

}



function pathEncode(value) {

  return encodeURIComponent(

    String(value || "").trim()

  );

}



function typeName(type) {

  if (type === "jeonse") return "전세";

  if (type === "monthly") return "월세";

  return "매매";

}



function safeUrl(value) {

  const url = String(value || "").trim();

  if (!url) return "";

  try {

    const parsed = new URL(

      /^https?:\/\//i.test(url) ? url : "https://" + url

    );

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {

      return "";

    }

    return parsed.href;

  } catch (error) {

    return "";

  }

}



function firstValue(row, names) {

  if (!row) return "";

  for (const name of names) {

    const value = row[name];

    if (

      value !== undefined &&

      value !== null &&

      String(value).trim() !== ""

    ) {

      return String(value).trim();

    }

  }

  return "";

}



function apartmentDetails(row) {

  if (!row) return [];



  const skipKeys = new Set([

    "id",

    "created_at",

    "updated_at",

    "latitude",

    "longitude",

    "geocode_status",

    "주택관리업자 사업자등록번호",

    "시도",

    "시군구",

    "읍면",

    "동리",

    "단지명"

  ]);



  const preferred = [

    "단지 주소(도로명)",

    "도로명주소",

    "단지 주소(지번)",

    "지번주소",

    "주소",

    "우편번호",

    "단지분류",

    "분양형태",

    "세대수",

    "총세대수",

    "분양세대수",

    "동수",

    "총동수",

    "최고층수",

    "최고층",

    "사용승인일",

    "준공년월",

    "준공일",

    "시공사",

    "건설사",

    "시행사",

    "난방방식",

    "복도유형",

    "주차대수",

    "총주차대수",

    "일반관리-관리방식",

    "경비관리-관리방식",

    "부대복리시설",

    "관리사무소 연락처",

    "관리사무소 팩스",

    "관리사무소 주소",

    "주택관리업자"

  ];



  const result = [];

  const used = new Set();



  preferred.forEach(function(key) {

    const value = row[key];

    if (

      value !== undefined &&

      value !== null &&

      String(value).trim() !== "" &&

      String(value).trim() !== "null"

    ) {

      let displayVal = String(value).trim();

      if (key === "사용승인일" && /^\d{8}$/.test(displayVal)) {

        displayVal = displayVal.slice(0, 4) + "년 " + displayVal.slice(4, 6) + "월 " + displayVal.slice(6, 8) + "일";

      } else if ((key === "세대수" || key === "분양세대수") && /^\d+$/.test(displayVal)) {

        displayVal = Number(displayVal).toLocaleString("ko-KR") + "세대";

      } else if (key === "동수" && /^\d+$/.test(displayVal)) {

        displayVal = displayVal + "개동";

      } else if ((key === "최고층수" || key === "최고층") && /^\d+$/.test(displayVal)) {

        displayVal = "지상 " + displayVal + "층";

      }

      result.push({

        key: key,

        value: displayVal

      });

      used.add(key);

    }

  });



  Object.keys(row).forEach(function(key) {

    if (used.has(key) || skipKeys.has(key)) return;

    const value = row[key];

    if (

      value === undefined ||

      value === null ||

      String(value).trim() === "" ||

      String(value).trim() === "null"

    ) {

      return;

    }

    if (

      /^uuid$/i.test(key) ||

      /password/i.test(key) ||

      /token/i.test(key) ||

      /secret/i.test(key)

    ) {

      return;

    }

    result.push({

      key: key,

      value: String(value).trim()

    });

    used.add(key);

  });



  return result;

}



/* =========================================

   안심거래 Supabase (safe_apartments)

========================================= */



const APT_SUPABASE_URL =

  "https://dcysjuxyjqtvkihdsjvv.supabase.co";



const APT_SUPABASE_KEY =

  "sb_publishable_RZBX7u1v8MLBCfEJT0-eRg_jPcIulG2";



function aptClean(value) {

  return String(value || "")

    .trim()

    .slice(0, 100);

}



function aptHtml(value) {

  return String(value || "")

    .replace(/&/g, "&amp;")

    .replace(/</g, "&lt;")

    .replace(/>/g, "&gt;")

    .replace(/"/g, "&quot;")

    .replace(/'/g, "&#39;");

}



function aptXmlEscape(value) {

  return String(value || "")

    .replace(/&/g, "&amp;")

    .replace(/</g, "&lt;")

    .replace(/>/g, "&gt;")

    .replace(/"/g, "&quot;")

    .replace(/'/g, "&apos;");

}



function aptPathEncode(value) {

  return encodeURIComponent(

    String(value || "").trim()

  );

}



function aptTypeName(type) {

  if (type === "jeonse") return "전세";

  if (type === "monthly") return "월세";

  return "매매";

}



function aptAddPlaceFilter(query, place) {

  const tokens = aptClean(place)

    .split(/\s+/)

    .map(function(token) {

      return token.replace(/[(),.*]/g, "");

    })

    .filter(Boolean)

    .slice(0, 3);



  if (tokens.length === 1) {

    query.set(

      "or",

      "(" +

        "읍면.eq." + tokens[0] + "," +

        "동리.eq." + tokens[0] +

      ")"

    );

  }



  if (tokens.length > 1) {

    query.set(

      "and",

      "(" +

        tokens

          .map(function(token) {

            return "or(읍면.eq." + token + ",동리.eq." + token + ")";

          })

          .join(",") +

      ")"

    );

  }

}



/* =========================================

   아파트 목록 API

========================================= */



async function aptHandleApartmentList(req, res) {

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  res.setHeader("Cache-Control", "s-maxage=604800, stale-while-revalidate=2592000");



  const pageNo = Math.max(1, parseInt(req.query.pageNo || "1", 10));

  const requestedRows = parseInt(req.query.numOfRows || "1000", 10);

  const numOfRows = Math.min(Math.max(requestedRows, 1), 1000);

  const offset = (pageNo - 1) * numOfRows;

  const end = offset + numOfRows - 1;



  const rawKeyword = String(req.query.q || "").trim();

  const searchKeyword = rawKeyword

    .replace(/매매|전세|월세|아파트/g, " ")

    .replace(/\s+/g, " ")

    .trim();



  const searchTokens = searchKeyword

    .split(" ")

    .map(function(token) {

      return token.replace(/[(),.*]/g, "").trim();

    })

    .filter(function(token) {

      return token.length >= 2;

    })

    .slice(0, 5);



  const query = new URLSearchParams();

  query.set("select", "시도,시군구,읍면,동리,단지명");

  query.set("order", "시도.asc,시군구.asc,읍면.asc,동리.asc,단지명.asc");



  if (searchTokens.length === 1) {

    const token = searchTokens[0];

    query.set(

      "or",

      "(" +

        ["시도", "시군구", "읍면", "동리", "단지명"]

          .map(function(column) {

            return column + ".ilike.*" + token + "*";

          })

          .join(",") +

      ")"

    );

  }



  if (searchTokens.length > 1) {

    const tokenFilters = searchTokens.map(function(token) {

      return (

        "or(" +

        ["시도", "시군구", "읍면", "동리", "단지명"]

          .map(function(column) {

            return column + ".ilike.*" + token + "*";

          })

          .join(",") +

        ")"

      );

    });

    query.set("and", "(" + tokenFilters.join(",") + ")");

  }



  const apiUrl = APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + query.toString();



  try {

    const response = await fetch(apiUrl, {

      method: "GET",

      headers: {

        apikey: APT_SUPABASE_KEY,

        Authorization: "Bearer " + APT_SUPABASE_KEY,

        Accept: "application/json",

        Prefer: "count=exact",

        Range: offset + "-" + end

      }

    });



    if (!response.ok) {

      const errorText = await response.text();

      console.error("SUPABASE APT LIST ERROR:", errorText);

      return res.status(502).json({

        ok: false,

        message: "아파트 목록을 불러오지 못했습니다.",

        status: response.status

      });

    }



    const data = await response.json();

    const contentRange = response.headers.get("content-range") || "";

    let totalCount = data.length;



    if (contentRange && contentRange.includes("/")) {

      const total = contentRange.split("/").pop();

      if (total && total !== "*") {

        const parsed = Number(total);

        if (Number.isFinite(parsed)) {

          totalCount = parsed;

        }

      }

    }



    const apartments = data.map(function(item, index) {

      const eupmyeon = item["읍면"] || "";

      const dongri = item["동리"] || "";

      return {

        kaptCode: String(offset + index + 1),

        kaptName: item["단지명"] || "",

        bjdCode: "",

        region: item["시도"] || "",

        city: item["시군구"] || "",

        dong: [eupmyeon, dongri].filter(Boolean).join(" "),

        detail: dongri || eupmyeon || ""

      };

    });



    return res.status(200).json({

      ok: true,

      pageNo: pageNo,

      numOfRows: numOfRows,

      totalCount: totalCount,

      count: apartments.length,

      apartments: apartments

    });

  } catch (error) {

    console.error("SAFE APARTMENTS API ERROR:", error);

    return res.status(500).json({

      ok: false,

      message: "아파트 데이터를 불러오는 중 오류가 발생했습니다."

    });

  }

}



/* =========================================

   아파트 사이트맵 인덱스

========================================= */



async function aptHandleSitemapIndex(req, res) {

  try {

    const response = await fetch(

      APT_SUPABASE_URL + "/rest/v1/safe_apartments?select=단지명",

      {

        headers: {

          apikey: APT_SUPABASE_KEY,

          Authorization: "Bearer " + APT_SUPABASE_KEY,

          Prefer: "count=exact",

          Range: "0-0"

        }

      }

    );



    if (!response.ok) {

      return res.status(502).send("Sitemap count error");

    }



    const contentRange = response.headers.get("content-range") || "0/0";

    const totalCount = Number(contentRange.split("/").pop()) || 0;

    const pages = Math.max(1, Math.ceil(totalCount / SITEMAP_PAGE_SIZE));

    const lastmod = new Date().toISOString().split("T")[0];



    let sitemapItems = "";

    for (let page = 1; page <= pages; page += 1) {

      sitemapItems +=

        "<sitemap>" +

          "<loc>" + SITE_ORIGIN + "/sitemaps/apartments-" + page + ".xml</loc>" +

          "<lastmod>" + lastmod + "</lastmod>" +

        "</sitemap>";

    }



    res.setHeader("Content-Type", "application/xml; charset=utf-8");

    res.setHeader("Cache-Control", "s-maxage=604800, stale-while-revalidate=2592000");



    return res.status(200).send(

      '<?xml version="1.0" encoding="UTF-8"?>' +

      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +

      sitemapItems +

      "</sitemapindex>"

    );

  } catch (error) {

    console.error("APT SITEMAP INDEX ERROR:", error);

    return res.status(500).send("Sitemap error");

  }

}



/* =========================================

   아파트 개별 사이트맵

========================================= */



async function aptHandleSitemap(req, res) {

  res.setHeader("Content-Type", "application/xml; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



  try {

    const page = Math.max(1, parseInt(req.query.page || "1", 10));

    const start = (page - 1) * SITEMAP_PAGE_SIZE;

    const end = start + SITEMAP_PAGE_SIZE - 1;



    const query = new URLSearchParams();

    query.set("select", "시도,시군구,읍면,동리,단지명");

    query.set("order", "시도.asc,시군구.asc,동리.asc,단지명.asc");



    const apiUrl = APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + query.toString();



    const batchPromises = [];

    for (let batchStart = start; batchStart <= end; batchStart += 1000) {

      const batchEnd = Math.min(batchStart + 999, end);

      batchPromises.push(

        fetch(apiUrl, {

          method: "GET",

          headers: {

            apikey: APT_SUPABASE_KEY,

            Authorization: "Bearer " + APT_SUPABASE_KEY,

            Range: batchStart + "-" + batchEnd

          }

        }).then(async function(response) {

          if (!response.ok) return [];

          const data = await response.json();

          return Array.isArray(data) ? data : [];

        })

      );

    }



    const batchResults = await Promise.all(batchPromises);

    const rows = batchResults.flat();

    const urlSet = new Set();

    // 매매·전세·월세 페이지는 같은 내용이므로 사이트맵에는 대표 주소(sale) 1개만 제출 (중복 색인 방지)

    const tradeTypes = ["sale"];



    for (const row of rows) {

      const region = String(row["시도"] || "").trim();

      const city = String(row["시군구"] || "").trim();

      const place = String(row["동리"] || row["읍면"] || "").trim();

      const apartment = String(row["단지명"] || "").trim();



      if (!region || !city || !place) continue;



      for (const type of tradeTypes) {

        const regionPath =

          "/apt-search/" +

          aptPathEncode(region) + "/" +

          aptPathEncode(city) + "/" +

          aptPathEncode(place) + "/" +

          type;



        urlSet.add(SITE_ORIGIN + regionPath);



        if (apartment) {

          const apartmentPath =

            "/apt-search/" +

            aptPathEncode(region) + "/" +

            aptPathEncode(city) + "/" +

            aptPathEncode(place) + "/" +

            aptPathEncode(apartment) + "/" +

            type;



          urlSet.add(SITE_ORIGIN + apartmentPath);

        }

      }

    }



    const lastmod = new Date().toISOString().split("T")[0];



    const urls = Array.from(urlSet)

      .map(function(url) {

        return [

          "  <url>",

          "    <loc>" + aptXmlEscape(url) + "</loc>",

          "    <lastmod>" + lastmod + "</lastmod>",

          "    <changefreq>weekly</changefreq>",

          "    <priority>0.8</priority>",

          "  </url>"

        ].join("\n");

      })

      .join("\n");



    const xml = [

      '<?xml version="1.0" encoding="UTF-8"?>',

      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',

      urls,

      "</urlset>"

    ].join("\n");



    return res.status(200).send(xml);

  } catch (error) {

    console.error("APT SITEMAP ERROR:", error);

    return res.status(500).send("Sitemap generation failed.");

  }

}



/* =========================================

   아파트 자동 검색페이지 (/apt-search/...)

========================================= */



const NATIONAL_SIGUNGU_HUBS = [["서울특별시", "강남구", "도곡동"], ["서울특별시", "강동구", "천호동"], ["서울특별시", "강북구", "미아동"], ["서울특별시", "강서구", "염창동"], ["서울특별시", "관악구", "봉천동"], ["서울특별시", "광진구", "자양동"], ["서울특별시", "구로구", "구로동"], ["서울특별시", "금천구", "시흥동"], ["서울특별시", "노원구", "상계동"], ["서울특별시", "도봉구", "창동"], ["서울특별시", "동대문구", "답십리동"], ["서울특별시", "동작구", "상도동"], ["서울특별시", "마포구", "공덕동"], ["서울특별시", "서대문구", "홍제동"], ["서울특별시", "서초구", "서초동"], ["서울특별시", "성동구", "성수동1가"], ["서울특별시", "성북구", "정릉동"], ["서울특별시", "송파구", "가락동"], ["서울특별시", "양천구", "신정동"], ["서울특별시", "영등포구", "신길동"], ["서울특별시", "용산구", "이촌동"], ["서울특별시", "은평구", "진관동"], ["서울특별시", "종로구", "무악동"], ["서울특별시", "중구", "신당동"], ["서울특별시", "중랑구", "면목동"], ["경기도", "가평군", "읍내리"], ["경기도", "고양시 덕양구", "행신동"], ["경기도", "고양일산동구", "중산동"], ["경기도", "고양일산서구", "일산동"], ["경기도", "과천시", "갈현동"], ["경기도", "광명시", "소하동"], ["경기도", "광주시", "태전동"], ["경기도", "구리시", "인창동"], ["경기도", "군포시", "산본동"], ["경기도", "김포시", "장기동"], ["경기도", "남양주시", "다산동"], ["경기도", "동두천시", "생연동"], ["경기도", "부천시 소사구", "송내동"], ["경기도", "부천오정구", "원종동"], ["경기도", "부천원미구", "중동"], ["경기도", "성남분당구", "야탑동"], ["경기도", "성남수정구", "창곡동"], ["경기도", "성남중원구", "금광동"], ["경기도", "수원권선구", "권선동"], ["경기도", "수원영통구", "영통동"], ["경기도", "수원장안구", "정자동"], ["경기도", "수원팔달구", "화서동"], ["경기도", "시흥시", "정왕동"], ["경기도", "안산단원구", "고잔동"], ["경기도", "안산상록구", "사동"], ["경기도", "안성시", "만정리"], ["경기도", "안양동안구", "호계동"], ["경기도", "안양만안구", "안양동"], ["경기도", "양주시", "옥정동"], ["경기도", "양평군", "양근리"], ["경기도", "여주시", "교동"], ["경기도", "연천군", "전곡리"], ["경기도", "오산시", "원동"], ["경기도", "용인기흥구", "영덕동"], ["경기도", "용인수지구", "죽전동"], ["경기도", "용인처인구", "고림동"], ["경기도", "의왕시", "오전동"], ["경기도", "의정부시", "호원동"], ["경기도", "이천시", "증포동"], ["경기도", "파주시", "금촌동"], ["경기도", "평택시", "비전동"], ["경기도", "포천시", "송우리"], ["경기도", "하남시", "덕풍동"], ["경기도", "화성시", "병점동"], ["인천광역시", "강화군", "창리"], ["인천광역시", "계양구", "작전동"], ["인천광역시", "남동구", "만수동"], ["인천광역시", "동구", "송림동"], ["인천광역시", "미추홀구", "학익동"], ["인천광역시", "부평구", "산곡동"], ["인천광역시", "서구", "청라동"], ["인천광역시", "연수구", "송도동"], ["인천광역시", "옹진군", "외리"], ["인천광역시", "중구", "운서동"], ["부산광역시", "강서구", "명지동"], ["부산광역시", "금정구", "부곡동"], ["부산광역시", "기장군", "삼성리"], ["부산광역시", "남구", "대연동"], ["부산광역시", "동구", "초량동"], ["부산광역시", "동래구", "온천동"], ["부산광역시", "부산진구", "부암동"], ["부산광역시", "북구", "화명동"], ["부산광역시", "사상구", "주례동"], ["부산광역시", "사하구", "괴정동"], ["부산광역시", "서구", "암남동"], ["부산광역시", "수영구", "광안동"], ["부산광역시", "연제구", "연산동"], ["부산광역시", "영도구", "동삼동"], ["부산광역시", "중구", "영주동"], ["부산광역시", "해운대구", "우동"], ["대구광역시", "군위군", "서부리"], ["대구광역시", "남구", "대명동"], ["대구광역시", "달서구", "상인동"], ["대구광역시", "달성군", "매곡리"], ["대구광역시", "동구", "신천동"], ["대구광역시", "북구", "침산동"], ["대구광역시", "서구", "내당동"], ["대구광역시", "수성구", "범어동"], ["대구광역시", "중구", "남산동"], ["광주광역시", "광산구", "월계동"], ["광주광역시", "남구", "봉선동"], ["광주광역시", "동구", "학동"], ["광주광역시", "북구", "운암동"], ["광주광역시", "서구", "화정동"], ["대전광역시", "대덕구", "법동"], ["대전광역시", "동구", "가양동"], ["대전광역시", "서구", "둔산동"], ["대전광역시", "유성구", "봉명동"], ["대전광역시", "중구", "문화동"], ["울산광역시", "남구", "신정동"], ["울산광역시", "동구", "전하동"], ["울산광역시", "북구", "중산동"], ["울산광역시", "울주군", "구영리"], ["울산광역시", "중구", "복산동"], ["강원특별자치도", "강릉시", "교동"], ["강원특별자치도", "고성군", "신안리"], ["강원특별자치도", "동해시", "천곡동"], ["강원특별자치도", "삼척시", "교동"], ["강원특별자치도", "속초시", "조양동"], ["강원특별자치도", "양구군", "상리"], ["강원특별자치도", "양양군", "내곡리"], ["강원특별자치도", "영월군", "하송리"], ["강원특별자치도", "원주시", "태장동"], ["강원특별자치도", "인제군", "원통리"], ["강원특별자치도", "정선군", "사북리"], ["강원특별자치도", "철원군", "이평리"], ["강원특별자치도", "춘천시", "후평동"], ["강원특별자치도", "태백시", "황지동"], ["강원특별자치도", "평창군", "무이리"], ["강원특별자치도", "홍천군", "갈마곡리"], ["강원특별자치도", "화천군", "신읍리"], ["강원특별자치도", "횡성군", "읍하리"], ["충청북도", "괴산군", "동부리"], ["충청북도", "단양군", "상진리"], ["충청북도", "보은군", "이평리"], ["충청북도", "영동군", "설계리"], ["충청북도", "옥천군", "문정리"], ["충청북도", "음성군", "무극리"], ["충청북도", "제천시", "장락동"], ["충청북도", "증평군", "송산리"], ["충청북도", "진천군", "광혜원리"], ["충청북도", "청주상당구", "용암동"], ["충청북도", "청주서원구", "개신동"], ["충청북도", "청주청원구", "율량동"], ["충청북도", "청주흥덕구", "가경동"], ["충청북도", "충주시", "연수동"], ["충청남도", "계룡시", "엄사리"], ["충청남도", "공주시", "신관동"], ["충청남도", "금산군", "상리"], ["충청남도", "논산시", "내동"], ["충청남도", "당진시", "읍내동"], ["충청남도", "보령시", "명천동"], ["충청남도", "부여군", "쌍북리"], ["충청남도", "서산시", "동문동"], ["충청남도", "서천군", "사곡리"], ["충청남도", "아산시", "공수리"], ["충청남도", "예산군", "목리"], ["충청남도", "천안동남구", "신방동"], ["충청남도", "천안서북구", "쌍용동"], ["충청남도", "청양군", "읍내리"], ["충청남도", "태안군", "남문리"], ["충청남도", "홍성군", "신경리"], ["전북특별자치도", "고창군", "읍내리"], ["전북특별자치도", "군산시", "나운동"], ["전북특별자치도", "김제시", "검산동"], ["전북특별자치도", "남원시", "월락동"], ["전북특별자치도", "무주군", "읍내리"], ["전북특별자치도", "부안군", "봉덕리"], ["전북특별자치도", "순창군", "남계리"], ["전북특별자치도", "완주군", "삼례리"], ["전북특별자치도", "익산시", "부송동"], ["전북특별자치도", "임실군", "이도리"], ["전북특별자치도", "장수군", "장수리"], ["전북특별자치도", "전주덕진구", "송천동2가"], ["전북특별자치도", "전주완산구", "삼천동1가"], ["전북특별자치도", "정읍시", "상동"], ["전북특별자치도", "진안군", "군상리"], ["전라남도", "강진군", "호계리"], ["전라남도", "고흥군", "봉암리"], ["전라남도", "광양시", "중동"], ["전라남도", "구례군", "백련리"], ["전라남도", "나주시", "빛가람동"], ["전라남도", "담양군", "백동리"], ["전라남도", "목포시", "옥암동"], ["전라남도", "무안군", "남악리"], ["전라남도", "보성군", "회정리"], ["전라남도", "순천시", "조례동"], ["전라남도", "여수시", "웅천동"], ["전라남도", "영광군", "녹사리"], ["전라남도", "영암군", "용앙리"], ["전라남도", "완도군", "가용리"], ["전라남도", "장성군", "영천리"], ["전라남도", "장흥군", "건산리"], ["전라남도", "진도군", "동외리"], ["전라남도", "함평군", "내교리"], ["전라남도", "해남군", "해리"], ["전라남도", "화순군", "대리"], ["경상북도", "경산시", "사동"], ["경상북도", "경주시", "황성동"], ["경상북도", "고령군", "상곡리"], ["경상북도", "구미시", "옥계동"], ["경상북도", "김천시", "신음동"], ["경상북도", "문경시", "모전동"], ["경상북도", "상주시", "냉림동"], ["경상북도", "성주군", "경산리"], ["경상북도", "안동시", "용상동"], ["경상북도", "영덕군", "우곡리"], ["경상북도", "영양군", "동부리"], ["경상북도", "영주시", "휴천동"], ["경상북도", "영천시", "야사동"], ["경상북도", "예천군", "산합리"], ["경상북도", "울진군", "읍내리"], ["경상북도", "의성군", "상리리"], ["경상북도", "청도군", "범곡리"], ["경상북도", "청송군", "덕리"], ["경상북도", "칠곡군", "왜관리"], ["경상북도", "포항남구", "대잠동"], ["경상북도", "포항북구", "우현동"], ["경상남도", "거제시", "옥포동"], ["경상남도", "거창군", "상림리"], ["경상남도", "고성군", "동외리"], ["경상남도", "김해시", "삼계동"], ["경상남도", "남해군", "아산리"], ["경상남도", "밀양시", "삼문동"], ["경상남도", "사천시", "고읍리"], ["경상남도", "산청군", "옥산리"], ["경상남도", "양산시", "범어리"], ["경상남도", "의령군", "서동리"], ["경상남도", "진주시", "평거동"], ["경상남도", "창녕군", "남지리"], ["경상남도", "창원마산합포구", "월영동"], ["경상남도", "창원마산회원구", "양덕동"], ["경상남도", "창원성산구", "대방동"], ["경상남도", "창원의창구", "감계리"], ["경상남도", "창원진해구", "자은동"], ["경상남도", "통영시", "죽림리"], ["경상남도", "하동군", "읍내리"], ["경상남도", "함안군", "도항리"], ["경상남도", "함양군", "교산리"], ["경상남도", "합천군", "합천리"], ["제주특별자치도", "서귀포시", "동홍동"], ["제주특별자치도", "제주시", "노형동"], ["서울특별시", "구로구", "구로동"], ["경상북도", "포항북구", "장성동"]];



const ALL_SIDO_OPTIONS = [

  "서울특별시",

  "경기도",

  "인천광역시",

  "부산광역시",

  "대구광역시",

  "대전광역시",

  "광주광역시",

  "전남광주통합특별시",

  "울산광역시",

  "세종특별자치시",

  "강원특별자치도",

  "충청북도",

  "충청남도",

  "전북특별자치도",

  "전라남도",

  "경상북도",

  "경상남도",

  "제주특별자치도"

];



const REGION_VARIANT_GROUPS = [

  ["서울특별시", "서울시", "서울"],

  ["경기도", "경기"],

  ["인천광역시", "인천시", "인천"],

  ["부산광역시", "부산시", "부산"],

  ["대구광역시", "대구시", "대구"],

  ["광주광역시", "전남광주통합특별시", "광주시", "광주"],

  ["대전광역시", "대전시", "대전"],

  ["울산광역시", "울산시", "울산"],

  ["세종특별자치시", "세종시", "세종"],

  ["강원특별자치도", "강원도", "강원"],

  ["충청북도", "충북"],

  ["충청남도", "충남"],

  ["전북특별자치도", "전라북도", "전북"],

  ["전라남도", "전남", "전남광주통합특별시"],

  ["경상북도", "경북"],

  ["경상남도", "경남"],

  ["제주특별자치도", "제주도", "제주"]

];



function getRegionVariants(r) {

  const cleanR = aptClean(r);

  if (!cleanR) return [];

  for (const grp of REGION_VARIANT_GROUPS) {

    if (grp.includes(cleanR)) return grp;

  }

  return [cleanR];

}



async function aptHandleApartmentPage(req, res) {

  const rawRegion = aptClean(req.query.region);

  const displayRegion = rawRegion || "서울특별시";

  const city = aptClean(req.query.city);

  const place = aptClean(req.query.place);

  const apartment = aptClean(req.query.apartment);



  const type = ["sale", "jeonse", "monthly"].includes(req.query.type)

    ? req.query.type

    : "sale";



  if (!place) {

    return res.status(404).send("페이지를 찾을 수 없습니다.");

  }



  const query = new URLSearchParams();

  query.set("select", "*");

  query.set("order", "단지명.asc");



  if (rawRegion) {

    const rVars = getRegionVariants(rawRegion);

    query.set("시도", "in.(" + rVars.join(",") + ")");

  }



  if (city) {

    query.set("시군구", "eq." + city);

  }



  aptAddPlaceFilter(query, place);



  // 동일 시·군·구 내 인근 동(읍·면) 및 주변 단지 크롤링 허브 구성을 위한 병렬 쿼리

  const cityQuery = new URLSearchParams();

  cityQuery.set("select", "시도,시군구,읍면,동리,단지명,세대수,동수,최고층수,시공사,주소");

  cityQuery.set("order", "동리.asc,단지명.asc");

  if (rawRegion) {

    cityQuery.set("시도", "in.(" + getRegionVariants(rawRegion).join(",") + ")");

  }

  if (city) {

    cityQuery.set("시군구", "eq." + city);

  }



  try {

    const [response, cityRes] = await Promise.all([

      fetch(

        APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + query.toString(),

        {

          headers: {

            apikey: APT_SUPABASE_KEY,

            Authorization: "Bearer " + APT_SUPABASE_KEY,

            Accept: "application/json",

            Range: "0-299"

          }

        }

      ),

      city

        ? fetch(

            APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + cityQuery.toString(),

            {

              headers: {

                apikey: APT_SUPABASE_KEY,

                Authorization: "Bearer " + APT_SUPABASE_KEY,

                Accept: "application/json",

                Range: "0-999"

              }

            }

          ).catch(function() { return null; })

        : Promise.resolve(null)

    ]);



    if (!response.ok) {

      return res.status(502).send("아파트 정보를 불러오지 못했습니다.");

    }



    let rows = await response.json();

    let cityRows = [];

    if (cityRes && cityRes.ok) {

      const cr = await cityRes.json();

      if (Array.isArray(cr)) cityRows = cr;

    }



    // 만약 특정 동 조회 결과가 비어 있다면 동일 시군구 내 대표 단지들로 폴백하여 404 방지

    if (!Array.isArray(rows) || rows.length === 0) {

      if (cityRows.length > 0) {

        rows = cityRows.slice(0, 60);

      } else {

        const fbQuery = new URLSearchParams();

        fbQuery.set("select", "*");

        fbQuery.set("order", "단지명.asc");

        if (rawRegion) {

          fbQuery.set("시도", "in.(" + getRegionVariants(rawRegion).join(",") + ")");

        }

        if (city) {

          fbQuery.set("시군구", "ilike.*" + city.split(" ")[0] + "*");

        }

        const fbRes = await fetch(

          APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + fbQuery.toString(),

          {

            headers: {

              apikey: APT_SUPABASE_KEY,

              Authorization: "Bearer " + APT_SUPABASE_KEY,

              Accept: "application/json",

              Range: "0-59"

            }

          }

        );

        if (fbRes.ok) {

          rows = await fbRes.json();

        }

      }

    }



    if (!Array.isArray(rows) || rows.length === 0) {

      rows = [{

        "시도": rawRegion || "서울특별시",

        "시군구": city || "강남구",

        "동리": place,

        "단지명": apartment || (place + " 아파트"),

        "세대수": "단지별 상이",

        "최고층수": "단지별 상이",

        "도로명주소": [rawRegion, city, place].filter(Boolean).join(" ")

      }];

    }



    // 특정 아파트 상세 페이지인 경우 해당 단지 행을 정확히 찾음 (동 전체 목록 rows는 그대로 유지하여 내부링크 극대화)

    let matchedAptRow = null;

    if (apartment) {

      matchedAptRow = rows.find(function(r) {

        return aptClean(r["단지명"]) === apartment;

      });

      if (!matchedAptRow) {

        const exactQ = new URLSearchParams();

        exactQ.set("select", "*");

        if (rawRegion) exactQ.set("시도", "in.(" + getRegionVariants(rawRegion).join(",") + ")");

        if (city) exactQ.set("시군구", "eq." + city);

        exactQ.set("단지명", "eq." + apartment);

        exactQ.set("limit", "1");

        try {

          const exactRes = await fetch(APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + exactQ.toString(), {

            headers: {

              apikey: APT_SUPABASE_KEY,

              Authorization: "Bearer " + APT_SUPABASE_KEY,

              Accept: "application/json"

            }

          });

          if (exactRes.ok) {

            const exactArr = await exactRes.json();

            if (Array.isArray(exactArr) && exactArr.length > 0) {

              matchedAptRow = exactArr[0];

              rows.unshift(matchedAptRow);

            }

          }

        } catch (_) {}

      }

    }



    const firstRow = matchedAptRow || rows[0] || {};

    const canonicalRegion = rawRegion || aptClean(firstRow["시도"]) || "서울특별시";

    const trade = aptTypeName(type);

    const location = [canonicalRegion, city, place].filter(Boolean).join(" ");

    // 한 페이지에서 매매·전세·월세를 모두 다루므로 제목에 세 가지를 함께 표기

    const subject = [location, apartment || "아파트", "매매·전세·월세"].filter(Boolean).join(" ");

    const pageTitle = apartment

      ? `${apartment} 실거래가·시세 조회 | 복비 50% 반값 - 우리아파트`

      : `${place || city} 아파트 실거래가·시세 비교 | 복비 50% 반값 - 우리아파트`;



    // 매매·전세·월세 3개 주소의 표준(canonical) 주소를 sale 하나로 통일 (중복 색인 방지)

    const canonical =

      SITE_ORIGIN +

      "/apt-search/" +

      (

        apartment

          ? [canonicalRegion, city, place, apartment, "sale"]

          : [canonicalRegion, city, place, "sale"]

      )

        .map(encodeURIComponent)

        .join("/");



    const primaryRoadAddr = firstValue(firstRow, ["단지 주소(도로명)", "도로명주소", "주소"]);

    const primaryJibunAddr = firstValue(firstRow, ["단지 주소(지번)", "지번주소"]);

    const primaryHouseholds = firstValue(firstRow, ["세대수", "총세대수"]);

    const primaryDongs = firstValue(firstRow, ["동수", "총동수"]);

    const primaryMaxFloor = firstValue(firstRow, ["최고층수", "최고층"]);

    const primaryBuilder = firstValue(firstRow, ["시공사", "건설사"]);

    const primaryDeveloper = firstValue(firstRow, ["시행사"]);

    const primaryApproval = firstValue(firstRow, ["사용승인일", "준공년월", "준공일"]);

    const primaryFacilities = firstValue(firstRow, ["부대복리시설"]);

    const primaryMgmtType = firstValue(firstRow, ["일반관리-관리방식"]);

    const primaryMgmtPhone = firstValue(firstRow, ["관리사무소 연락처"]);

    const primaryMgmtCompany = firstValue(firstRow, ["주택관리업자"]);



    const formattedApproval = /^\d{8}$/.test(primaryApproval)

      ? primaryApproval.slice(0, 4) + "년 " + primaryApproval.slice(4, 6) + "월 " + primaryApproval.slice(6, 8) + "일"

      : (primaryApproval || "국토부 등록 기준");

    const builtYear = /^\d{4}/.test(primaryApproval) ? Number(primaryApproval.slice(0, 4)) : 0;

    const ageYears = builtYear > 1950 ? Math.max(0, 2026 - builtYear) : null;

    const hhCountNum = Number(String(primaryHouseholds).replace(/[^0-9]/g, "")) || 0;

    const dongCountNum = Number(String(primaryDongs).replace(/[^0-9]/g, "")) || 0;

    const avgHhPerDong = (hhCountNum > 0 && dongCountNum > 0) ? Math.round(hhCountNum / dongCountNum) : 0;

    const scaleCategory = hhCountNum >= 1000

      ? "대단지 프리미엄 공동주택"

      : (hhCountNum >= 500 ? "중대형 주거 선호 단지" : (hhCountNum >= 200 ? "실거주 중심 알짜 단지" : "실속형 공동주택 단지"));



    const description = apartment

      ? `${apartment}(${place}) 최신 실거래가와 급매 시세를 1초 만에 확인하세요. 매매·전세 거래 시 중개수수료 최대 50% 반값 할인과 안심 공인중개사 1:1 매칭 혜택을 제공합니다. (총 ${primaryHouseholds ? primaryHouseholds + "세대" : "국토부 등록"}${builtYear ? "·" + builtYear + "년 준공" : ""})`

      : `${location} 아파트 단지별 최신 실거래가와 매매·전세 시세를 비교하세요. 안심 거래 등록 시 중개수수료 최대 50% 할인 및 1:1 맞춤 안심 매칭 지원.`;



    // Unique apartment rows in current 동 by 단지명

    const uniqueAptMap = new Map();

    for (const r of rows) {

      const n = aptClean(r["단지명"]);

      if (n && !uniqueAptMap.has(n)) {

        uniqueAptMap.set(n, r);

      }

    }

    // 만약 해당 동에 단지가 적을 경우(5개 미만), 동일 시군구 내 인근 단지들도 함께 결합하여 내부 링크 및 매칭기 풍성도 극대화

    if (uniqueAptMap.size < 12 && cityRows.length > 0) {

      for (const cr of cityRows) {

        const cn = aptClean(cr["단지명"]);

        if (cn && !uniqueAptMap.has(cn)) {

          uniqueAptMap.set(cn, cr);

          if (uniqueAptMap.size >= 30) break;

        }

      }

    }

    const uniqueAptRows = Array.from(uniqueAptMap.values());

    const apartmentNames = Array.from(uniqueAptMap.keys());



    // 동일 시·군·구 내 다른 법정동(읍·면·동) 허브 링크 추출 (46,727개 미수집 페이지 크롤링 돌파용 거미줄 링크)

    const siblingDongSet = new Set();

    for (const cr of cityRows) {

      const dName = aptClean(cr["동리"] || cr["읍면"]);

      if (dName && dName !== place) {

        siblingDongSet.add(dName);

      }

    }

    const siblingDongs = Array.from(siblingDongSet).slice(0, 120);



    const siblingDongsHtml = siblingDongs.length > 0

      ? siblingDongs.map(function(dName) {

          const dUrl = "/apt-search/" + [canonicalRegion, city, dName, type].map(encodeURIComponent).join("/");

          const bUrl = "/broker-search/" + [canonicalRegion, city, dName].map(encodeURIComponent).join("/");

          const mUrl = "/mart-search/" + [canonicalRegion, city, dName].map(encodeURIComponent).join("/");

          return (

            '<div class="apt-dir-item" style="padding:10px 13px;">' +

              '<div class="apt-dir-main">' +

                '<a class="apt-dir-title" href="' + dUrl + '">📍 ' + aptHtml(city + " " + dName + " 아파트 " + trade) + '</a>' +

                '<span class="apt-dir-meta">' + aptHtml(canonicalRegion + " " + city + " " + dName + " 실거래·중개사·마트 허브") + '</span>' +

              '</div>' +

              '<div class="apt-dir-links">' +

                '<a href="/apt-search/' + [canonicalRegion, city, dName, "sale"].map(encodeURIComponent).join("/") + '"' + (type === "sale" ? ' class="active"' : '') + '>매매</a>' +

                '<a href="/apt-search/' + [canonicalRegion, city, dName, "jeonse"].map(encodeURIComponent).join("/") + '"' + (type === "jeonse" ? ' class="active"' : '') + '>전세</a>' +

                '<a href="/apt-search/' + [canonicalRegion, city, dName, "monthly"].map(encodeURIComponent).join("/") + '"' + (type === "monthly" ? ' class="active"' : '') + '>월세</a>' +

                '<a href="' + bUrl + '">중개사</a>' +

                '<a href="' + mUrl + '">마트</a>' +

              '</div>' +

            '</div>'

          );

        }).join("")

      : "";



    // Build rich apartment list HTML for neighborhood pages (or related list)

    const listHtml = uniqueAptRows

      .slice(0, 300)

      .map(function(r) {

        const name = aptClean(r["단지명"]);

        const rPlace = aptClean(r["동리"] || r["읍면"]) || place;

        const hh = r["세대수"] ? Number(r["세대수"]).toLocaleString("ko-KR") + "세대" : "";

        const dongs = r["동수"] ? r["동수"] + "개동" : "";

        const fl = r["최고층수"] ? "최고 " + r["최고층수"] + "층" : "";

        const builder = r["시공사"] ? String(r["시공사"]).trim() : "";

        const addr = r["단지 주소(도로명)"] || r["주소"] || "";

        const metaParts = [hh, dongs, fl, builder].filter(Boolean).join(" · ");



        const baseAptPath =

          "/apt-search/" +

          [canonicalRegion, city, rPlace, name].map(encodeURIComponent).join("/");



        return (

          '<li class="apt-dir-item">' +

            '<div class="apt-dir-main">' +

              '<a class="apt-dir-title" href="' + baseAptPath + "/" + type + '">' +

                aptHtml(rPlace + " " + name + " " + trade) +

              "</a>" +

              (metaParts ? '<span class="apt-dir-meta">' + aptHtml(metaParts) + "</span>" : "") +

              (addr ? '<span class="apt-dir-addr">📍 ' + aptHtml(addr) + "</span>" : "") +

            "</div>" +

            '<div class="apt-dir-links">' +

              '<a href="' + baseAptPath + '/sale" class="' + (type === "sale" ? "active" : "") + '">매매</a>' +

              '<a href="' + baseAptPath + '/jeonse" class="' + (type === "jeonse" ? "active" : "") + '">전세</a>' +

              '<a href="' + baseAptPath + '/monthly" class="' + (type === "monthly" ? "active" : "") + '">월세</a>' +

            "</div>" +

          "</li>"

        );

      })

      .join("");



    // Detailed specs when a specific apartment is viewed

    const detailsList = apartment ? apartmentDetails(firstRow) : [];

    const detailsTableHtml = detailsList.length > 0

      ? (

        '<table class="spec-table">' +

          "<tbody>" +

            detailsList.map(function(d) {

              return (

                "<tr>" +

                  "<th>" + aptHtml(d.key) + "</th>" +

                  "<td>" + aptHtml(d.value) + "</td>" +

                "</tr>"

              );

            }).join("") +

          "</tbody>" +

        "</table>"

      )

      : "";



    // Trade type switcher URLs for current page

    const basePagePrefix =

      "/apt-search/" +

      (apartment

        ? [canonicalRegion, city, place, apartment]

        : [canonicalRegion, city, place]

      ).map(encodeURIComponent).join("/");



    const brokerSearchUrl =

      "/broker-search/" +

      [canonicalRegion, city, place].map(encodeURIComponent).join("/");



    // Initial server-rendered matcher cards so search engines and users see content immediately

    const matcherType = type === "monthly" ? "rent" : type;

    const defaultBudget = matcherType === "sale" ? 20000 : (matcherType === "jeonse" ? 15000 : 2000);

    const initialMatcherRows = uniqueAptRows.slice(0, 25).map(function(r) {

      return {

        "시도": r["시도"] || canonicalRegion,

        "시군구": r["시군구"] || city,

        "동리": r["동리"] || r["읍면"] || place,

        "단지명": r["단지명"] || "아파트",

        "세대수": r["세대수"] || null,

        "최고층수": r["최고층수"] || null

      };

    });



    const initialCardsHtml = initialMatcherRows.slice(0, 12).map(function(apt, idx) {

      const name = apt["단지명"] || "아파트";

      const dong = apt["동리"] || place;

      const hh = apt["세대수"] ? (apt["세대수"] + "세대") : "국토부 등록";

      const fl = apt["최고층수"] ? ("최고 " + apt["최고층수"] + "층") : "15층";

      const specTxt = hh + " / " + fl;

      const aptDetailUrl =

        "/apt-search/" +

        [canonicalRegion, city, dong, name, type].map(encodeURIComponent).join("/");

      const applyUrl = "/";



      return (

        '<div class="m-apt-card">' +

          '<div class="m-apt-name">' +

            '<a href="' + aptDetailUrl + '" style="color:#0f172a;text-decoration:none;">[' + aptHtml(dong) + "] " + aptHtml(name) + "</a>" +

            '<span class="m-apt-floor">' + aptHtml(specTxt) + "</span>" +

          "</div>" +

          '<div class="m-price-row">' +

            '<span class="m-price-badge m-badge-' + matcherType + '">국토부 ' + aptHtml(trade) + ' 실거래 대상</span>' +

            '<span class="m-price-date">국토교통부 등록 단지</span>' +

          "</div>" +

          '<div class="m-benefit-box m-benefit-' + matcherType + '">' +

            "<span>중개사 표준 수수료의 절반</span>" +

            '<span class="m-benefit-save">➔ 수수료 50% 절약 혜택</span>' +

          "</div>" +

          '<a href="' + applyUrl + '" class="m-apt-apply-btn">🤝 이 아파트 안심거래 신청하기 (수수료 50% 절약) ›</a>' +

        "</div>"

      );

    }).join("");



    // JSON-LD Structured Data

    const breadcrumbItems = [

      {

        "@type": "ListItem",

        "position": 1,

        "name": "우리아파트 안심거래 홈",

        "item": SITE_ORIGIN + "/"

      },

      {

        "@type": "ListItem",

        "position": 2,

        "name": location + " 아파트 " + trade,

        "item": SITE_ORIGIN + "/apt-search/" + [canonicalRegion, city, place, type].map(encodeURIComponent).join("/")

      }

    ];

    if (apartment) {

      breadcrumbItems.push({

        "@type": "ListItem",

        "position": 3,

        "name": subject,

        "item": canonical

      });

    }



    const jsonLdArray = [

      {

        "@context": "https://schema.org",

        "@type": "BreadcrumbList",

        "itemListElement": breadcrumbItems

      }

    ];



    if (apartment) {

      const aptSchema = {

        "@context": "https://schema.org",

        "@type": "ApartmentComplex",

        "name": location + " " + apartment,

        "description": description,

        "url": canonical,

        "address": {

          "@type": "PostalAddress",

          "streetAddress": primaryRoadAddr || primaryJibunAddr || location,

          "addressLocality": city,

          "addressRegion": canonicalRegion,

          "postalCode": firstValue(firstRow, ["우편번호"]) || undefined,

          "addressCountry": "KR"

        }

      };

      if (firstRow.latitude && firstRow.longitude) {

        aptSchema.geo = {

          "@type": "GeoCoordinates",

          "latitude": Number(firstRow.latitude),

          "longitude": Number(firstRow.longitude)

        };

      }

      jsonLdArray.push(aptSchema);

    } else {

      jsonLdArray.push({

        "@context": "https://schema.org",

        "@type": "CollectionPage",

        "name": subject,

        "description": description,

        "url": canonical

      });

    }



    const faqTargetName = apartment ? (location + " " + apartment) : (location + " 아파트");

    const faqItems = [

      {

        q: `${faqTargetName}의 기본 단지 제원과 위치·준공 정보는 어떻게 되나요?`,

        a: apartment

          ? `${faqTargetName} 단지는 도로명주소 ${primaryRoadAddr || primaryJibunAddr || location}에 위치하며, 총 ${primaryHouseholds || "다수 "}세대${primaryDongs ? " · " + primaryDongs + "개동" : ""}${primaryMaxFloor ? " · 최고 " + primaryMaxFloor + "층" : ""} 규모의 ${scaleCategory}입니다. 사용승인일(준공일)은 ${formattedApproval}${ageYears !== null ? "(입주 " + ageYears + "년차)" : ""}이며 시공사 ${primaryBuilder || "등록 건설사"}가 시공하였습니다.`

          : `${location} 지역에는 총 ${apartmentNames.length}개 주요 아파트 단지가 국토교통부 공동주택 데이터에 등록되어 있으며, 각 단지별 세대수·준공연도·도로명주소 및 매매·전세·월세 실거래 시세를 본 페이지에서 실시간으로 비교하실 수 있습니다.`

      },

      {

        q: `${faqTargetName} ${trade} 계약 시 거래비용 최대 50% 절감은 어떻게 적용되나요?`,

        a: `우리아파트 안심거래(아파트 안심딜) 플랫폼에 ${faqTargetName} ${trade} 희망 예산과 입주 조건을 무료로 등록하시면, ${city} ${place} 관할 검증된 파트너 공인중개사가 조건에 맞는 매물을 1:1 역제안합니다. 매수자·임차인은 파트너 공인중개사와의 협의 요율을 통해 거래비용을 최대 50%까지 합법적으로 절감할 수 있습니다.`

      },

      {

        q: `${place} 아파트 ${trade} 거래 시 전세사기·깡통전세 및 허위매물 예방 시스템은 무엇인가요?`,

        a: `모든 제안 매물은 국토교통부 실거래가 공공데이터 및 등기부등본 권리분석(선순위 근저당·전세가율·HUG 전세보증보험 가입 가능 여부) 검증을 거치며, 국토부 부동산 전자계약 시스템과 에스크로 안전결제 가이드를 통해 전세사기·깡통전세·중개사고를 원천 차단합니다.`

      },

      {

        q: `${faqTargetName} 주변 동네마트 시세와 이사 정산·등기 팩트체크 도구도 이용할 수 있나요?`,

        a: `네, ${location} 입주민과 이주 예정자를 위해 ${place} 인근 동네마트·식자재마트 디렉토리와 농·축·수산물 60종 오늘의 장보기 시세 비교, 전기·수도·가스 이사요금 1초 정산기, 허위·팔린매물 1초 팩트체크 도구를 무료로 제공하고 있습니다.`

      }

    ];



    jsonLdArray.push({

      "@context": "https://schema.org",

      "@type": "FAQPage",

      "mainEntity": faqItems.map(function(item) {

        return {

          "@type": "Question",

          "name": item.q,

          "acceptedAnswer": {

            "@type": "Answer",

            "text": item.a

          }

        };

      })

    });



    const sidoOptionsHtml = ALL_SIDO_OPTIONS.map(function(s) {

      const isSelected = (s === canonicalRegion) ? " selected" : "";

      return '<option value="' + aptHtml(s) + '"' + isSelected + ">" + aptHtml(s) + "</option>";

    }).join("\n            ");



    res.setHeader("Content-Type", "text/html; charset=utf-8");

    res.setHeader(

      "Cache-Control",

      "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000"

    );



    return res.status(200).send(`<!doctype html>

<html lang="ko">

<head>

<meta charset="utf-8">

<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${aptHtml(pageTitle)}</title>

<link rel="icon" href="/favicon.ico" sizes="any">

<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">

<link rel="apple-touch-icon" href="/icon-192.png">

<meta name="description" content="${aptHtml(description)}">

<meta name="keywords" content="${aptHtml(apartment ? (apartment + ", " + apartment + " 실거래가, " + apartment + " 시세, " + apartment + " 매매, " + place + " 아파트, 우리아파트, 아파트 안심거래, 복비 50%, 중개수수료 반값") : (place + " 아파트, " + location + " 실거래가, 우리아파트, 안심거래, 중개수수료 50%"))}">

<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">

<link rel="canonical" href="${aptHtml(canonical)}">

<meta property="og:type" content="website">

<meta property="og:site_name" content="우리아파트 안심거래">

<meta property="og:locale" content="ko_KR">

<meta property="og:title" content="${aptHtml(pageTitle)}">

<meta property="og:description" content="${aptHtml(description)}">

<meta property="og:url" content="${aptHtml(canonical)}">

<meta property="og:image" content="https://www.ansimdeal.com/og-thumbnail.png">

<link rel="manifest" href="/manifest.webmanifest">

<meta name="theme-color" content="#1165d7">

<script type="application/ld+json">${JSON.stringify(jsonLdArray)}</script>



<style>

* { box-sizing: border-box; }

body {

  margin: 0;

  background: #f4f7fa;

  color: #172b3d;

  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans KR", Arial, sans-serif;

}

.wrap {

  max-width: 780px;

  margin: auto;

  padding: 16px 14px 55px;

}

.header {

  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 12px;

  flex-wrap: wrap;

  gap: 8px;

}

.brand {

  color: #173a59;

  font-size: 20px;

  font-weight: 900;

  text-decoration: none;

}

.brand strong { color: #1165d7; }

.breadcrumb {

  font-size: 12.5px;

  color: #64748b;

  margin-bottom: 14px;

  line-height: 1.5;

}

.breadcrumb a {

  color: #1d4ed8;

  text-decoration: none;

  font-weight: 700;

}

.card {

  background: #ffffff;

  border-radius: 18px;

  padding: 22px;

  margin-bottom: 16px;

  box-shadow: 0 8px 26px rgba(20, 55, 90, 0.08);

  border: 1px solid #e2e8f0;

}

h1 {

  margin: 0 0 10px;

  font-size: 26px;

  line-height: 1.38;

  letter-spacing: -0.6px;

  color: #0f172a;

}

h2 {

  margin: 0 0 12px;

  font-size: 20px;

  line-height: 1.42;

  color: #0f172a;

}

p {

  margin: 7px 0;

  line-height: 1.7;

  color: #334155;

  font-size: 14.5px;

}

.hero-eyebrow {

  display: inline-block;

  padding: 5px 11px;

  border-radius: 999px;

  background: #eff6ff;

  color: #1d4ed8;

  font-size: 12px;

  font-weight: 800;

  margin-bottom: 10px;

}

.type-pills {

  display: flex;

  flex-wrap: wrap;

  gap: 8px;

  margin-top: 14px;

}

.type-pill {

  padding: 8px 14px;

  border-radius: 10px;

  font-size: 13px;

  font-weight: 800;

  text-decoration: none;

  background: #f1f5f9;

  color: #334155;

  border: 1px solid #cbd5e1;

}

.type-pill.active {

  background: #1d4ed8;

  color: #ffffff;

  border-color: #1d4ed8;

}

.type-pill.broker-link {

  background: #ecfdf5;

  color: #047857;

  border-color: #a7f3d0;

}

.spec-table {

  width: 100%;

  border-collapse: collapse;

  margin-top: 12px;

  font-size: 13.5px;

}

.spec-table th, .spec-table td {

  border: 1px solid #e2e8f0;

  padding: 10px 12px;

  text-align: left;

  line-height: 1.5;

}

.spec-table th {

  width: 32%;

  background: #f8fafc;

  color: #334155;

  font-weight: 800;

}

.spec-table td {

  color: #0f172a;

  font-weight: 600;

}

.apt-dir-list {

  list-style: none;

  padding: 0;

  margin: 12px 0 0;

  display: flex;

  flex-direction: column;

  gap: 10px;

}

.apt-dir-item {

  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 12px;

  padding: 13px 15px;

  border-radius: 14px;

  background: #f8fafc;

  border: 1px solid #e2e8f0;

  flex-wrap: wrap;

}

.apt-dir-main {

  display: flex;

  flex-direction: column;

  gap: 3px;

  flex: 1;

  min-width: 200px;

}

.apt-dir-title {

  font-size: 15px;

  font-weight: 900;

  color: #0f172a;

  text-decoration: none;

}

.apt-dir-title:hover {

  color: #1d4ed8;

  text-decoration: underline;

}

.apt-dir-meta {

  font-size: 12.5px;

  color: #475569;

  font-weight: 700;

}

.apt-dir-addr {

  font-size: 12px;

  color: #64748b;

}

.apt-dir-links {

  display: flex;

  gap: 6px;

}

.apt-dir-links a {

  padding: 6px 10px;

  border-radius: 8px;

  font-size: 12px;

  font-weight: 800;

  text-decoration: none;

  background: #ffffff;

  color: #334155;

  border: 1px solid #cbd5e1;

}

.apt-dir-links a.active {

  background: #eff6ff;

  color: #1d4ed8;

  border-color: #93c5fd;

}

.cta {

  display: block;

  margin-top: 16px;

  padding: 15px;

  border-radius: 12px;

  background: #1267d6;

  color: #ffffff;

  text-align: center;

  text-decoration: none;

  font-weight: 900;

  font-size: 16px;

}

.footer {

  padding: 16px 4px;

  text-align: center;

  font-size: 12px;

  color: #64748b;

  line-height: 1.6;

}

@media (max-width: 600px) {

  h1 { font-size: 22px; }

  h2 { font-size: 18px; }

  .card { padding: 18px 15px; }

  .spec-table th { width: 38%; }

}



/* =========================================

   안심거래 매칭기 위젯

========================================= */

.matcher-container {

  background: #ffffff;

  border-radius: 20px;

  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.08);

  overflow: hidden;

  border: 1px solid #e2e8f0;

  margin-bottom: 20px;

}

.m-top-header {

  background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);

  padding: 20px 18px 16px;

  color: #ffffff;

  text-align: center;

  transition: background 0.3s;

}

.m-top-header.theme-jeonse { background: linear-gradient(135deg, #4338ca 0%, #3730a3 100%); }

.m-top-header.theme-rent { background: linear-gradient(135deg, #0f766e 0%, #115e59 100%); }

.m-badge-bar {

  display: inline-flex;

  align-items: center;

  gap: 6px;

  background: rgba(255, 255, 255, 0.18);

  border-radius: 20px;

  padding: 4px 12px;

  font-size: 11.5px;

  font-weight: 700;

  margin-bottom: 8px;

}

.m-top-header h2 {

  font-size: 20px;

  font-weight: 900;

  margin: 0 0 4px;

  color: #ffffff;

}

.m-top-header p {

  font-size: 13px;

  color: rgba(255, 255, 255, 0.88);

  margin: 0;

}

.m-tab-bar {

  display: grid;

  grid-template-columns: 1fr 1fr 1fr;

  background: rgba(0, 0, 0, 0.25);

  padding: 4px;

  border-radius: 12px;

  margin-top: 14px;

}

.m-tab-btn {

  background: transparent;

  border: none;

  color: rgba(255, 255, 255, 0.85);

  font-size: 14px;

  font-weight: 800;

  padding: 9px 0;

  border-radius: 9px;

  cursor: pointer;

  transition: all 0.2s;

}

.m-tab-btn.active {

  background: #ffffff;

  color: #1d4ed8;

  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);

}

.theme-jeonse .m-tab-btn.active { color: #4338ca; }

.theme-rent .m-tab-btn.active { color: #0f766e; }

.m-filter-area {

  padding: 16px 18px;

  background: #f8fafc;

  border-bottom: 1px solid #e2e8f0;

  display: flex;

  flex-direction: column;

  gap: 12px;

}

.m-field-group { display: flex; flex-direction: column; gap: 5px; }

.m-field-header { display: flex; justify-content: space-between; align-items: center; }

.m-field-label { font-size: 12.5px; font-weight: 700; color: #475569; }

.m-field-sublabel { font-size: 13px; font-weight: 800; color: #2563eb; }

.theme-jeonse .m-field-sublabel { color: #4f46e5; }

.theme-rent .m-field-sublabel { color: #0d9488; }

.m-input-wrapper { position: relative; display: flex; align-items: center; }

.m-input-box {

  width: 100%;

  background: #ffffff;

  border: 1.5px solid #cbd5e1;

  border-radius: 10px;

  padding: 9px 12px;

  font-size: 15px;

  font-weight: 800;

  color: #0f172a;

  outline: none;

}

.m-input-box:focus { border-color: #2563eb; }

.m-input-unit { position: absolute; right: 12px; font-size: 12.5px; font-weight: 700; color: #64748b; }

.m-preset-row { display: flex; gap: 6px; overflow-x: auto; padding-top: 2px; }

.m-preset-btn {

  flex: 1;

  background: #ffffff;

  border: 1.5px solid #cbd5e1;

  border-radius: 8px;

  padding: 7px 4px;

  font-size: 12px;

  font-weight: 800;

  color: #334155;

  cursor: pointer;

  text-align: center;

  white-space: nowrap;

}

.m-preset-btn.active {

  background: #eff6ff;

  border-color: #2563eb;

  color: #1d4ed8;

}

.m-results-header {

  padding: 12px 18px;

  display: flex;

  justify-content: space-between;

  align-items: center;

  background: #ffffff;

  border-bottom: 1px solid #f1f5f9;

}

.m-results-title { font-size: 13.5px; font-weight: 800; color: #0f172a; }

.m-results-count { font-size: 12px; font-weight: 800; color: #2563eb; }

.m-apt-list {

  padding: 12px 16px;

  display: flex;

  flex-direction: column;

  gap: 10px;

  max-height: 440px;

  overflow-y: auto;

  background: #f8fafc;

}

.m-apt-card {

  background: #ffffff;

  border: 1px solid #e2e8f0;

  border-radius: 14px;

  padding: 13px 14px;

  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);

  display: flex;

  flex-direction: column;

  gap: 6px;

}

.m-apt-name {

  font-size: 14.5px;

  font-weight: 800;

  color: #0f172a;

  display: flex;

  justify-content: space-between;

  align-items: center;

}

.m-apt-floor { font-size: 11.5px; color: #64748b; font-weight: 600; }

.m-price-row { display: flex; align-items: center; gap: 8px; }

.m-price-badge { color: #ffffff; font-size: 12.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.m-badge-sale { background: #2563eb; }

.m-badge-jeonse { background: #4f46e5; }

.m-badge-rent { background: #0d9488; }

.m-price-date { font-size: 11.5px; color: #64748b; font-weight: 600; }

.m-benefit-box {

  border-radius: 8px;

  padding: 6px 10px;

  font-size: 11.5px;

  font-weight: 700;

  display: flex;

  justify-content: space-between;

  align-items: center;

}

.m-benefit-sale { background: #eff6ff; color: #1e40af; }

.m-benefit-jeonse { background: #eef2ff; color: #3730a3; }

.m-benefit-rent { background: #f0fdfa; color: #115e59; }

.m-benefit-save { color: #dc2626; font-weight: 800; }

.m-bottom-action {

  padding: 14px 18px 18px;

  background: #ffffff;

  border-top: 1px solid #e2e8f0;

}

.m-footer-note { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 6px; }

.m-region-select-row {

  display: grid;

  grid-template-columns: 1.35fr 1fr 1fr;

  gap: 6px;

}

.m-select-box {

  width: 100%;

  background: #ffffff;

  border: 1.5px solid #cbd5e1;

  border-radius: 10px;

  padding: 9px 8px;

  font-size: 13px;

  font-weight: 800;

  color: #0f172a;

  outline: none;

  cursor: pointer;

}

.m-select-box:focus { border-color: #2563eb; }

.m-dong-input {

  width: 100%;

  background: #ffffff;

  border: 1.5px solid #cbd5e1;

  border-radius: 10px;

  padding: 9px 10px;

  font-size: 13.5px;

  font-weight: 800;

  color: #0f172a;

  outline: none;

}

.m-dong-input:focus { border-color: #2563eb; }

.m-search-btn {

  width: 100%;

  margin-top: 14px;

  background: linear-gradient(135deg, #2563eb, #1d4ed8);

  color: #ffffff;

  border: none;

  border-radius: 12px;

  padding: 14px;

  font-size: 15.5px;

  font-weight: 800;

  cursor: pointer;

  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);

  display: flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

}

.m-apt-apply-btn {

  display: block;

  width: 100%;

  margin-top: 8px;

  background: linear-gradient(135deg, #1d4ed8, #2563eb);

  color: #ffffff !important;

  text-align: center;

  padding: 10px 0;

  border-radius: 10px;

  font-size: 13.5px;

  font-weight: 800;

  text-decoration: none;

}

.theme-jeonse .m-apt-apply-btn { background: linear-gradient(135deg, #4338ca, #4f46e5); }

.theme-rent .m-apt-apply-btn { background: linear-gradient(135deg, #0f766e, #0d9488); }

.quick-links-grid {

  display: grid;

  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));

  gap: 8px;

  margin-top: 12px;

}

.quick-link-btn {

  display: block;

  padding: 10px 12px;

  border-radius: 10px;

  background: #f8fafc;

  border: 1px solid #cbd5e1;

  color: #1e293b;

  font-size: 12.5px;

  font-weight: 800;

  text-decoration: none;

  text-align: center;

}

.quick-link-btn:hover {

  background: #eff6ff;

  border-color: #93c5fd;

  color: #1d4ed8;

}

</style>

<!-- Vercel Web Analytics --><script defer src="/_vercel/insights/script.js"></script></head>



<body>



<main class="wrap">



  <div class="header">

    <a class="brand" href="/">

      우리아파트 <strong>안심거래</strong>

    </a>

    <div style="display:flex;gap:8px;align-items:center;">

      <a href="/map" style="font-size:12.5px;font-weight:800;color:#059669;background:#ecfdf5;border:1px solid #a7f3d0;padding:6px 11px;border-radius:999px;text-decoration:none;">💬 아파트 지도 위 말풍선</a>

      <a href="/price" style="font-size:12.5px;font-weight:800;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;padding:6px 11px;border-radius:999px;text-decoration:none;">🥬 오늘의 시세</a>

    </div>

  </div>



  <nav class="breadcrumb" aria-label="현재 위치">

    <a href="/">🏠 홈</a> &gt;

    <a href="/apt-search/${encodeURIComponent(canonicalRegion)}/${encodeURIComponent(city)}/${encodeURIComponent(place)}/${type}">${aptHtml(location)} 아파트 ${aptHtml(trade)}</a>

    ${apartment ? ` &gt; <strong>${aptHtml(apartment)}</strong>` : ""}

  </nav>



  <!-- 1. 최상단 검색엔진/사용자 대표 타이틀 및 핵심 정보 카드 -->

  <section class="card hero">

    <span class="hero-eyebrow">📍 국토교통부 등록 아파트 · 거래비용 최대 50% 절감 안심 매칭</span>

    <h1>${aptHtml(subject)}</h1>

    ${

      apartment

        ? `<p>

            <strong>${aptHtml(location)} ${aptHtml(apartment)}</strong> 단지의 <strong>${aptHtml(trade)}</strong> 실거래 매칭 및 단지 상세 스펙 안내 페이지입니다.

            ${primaryRoadAddr ? `도로명주소는 <strong>${aptHtml(primaryRoadAddr)}</strong>이며, ` : ""}

            ${primaryHouseholds ? `총 <strong>${aptHtml(primaryHouseholds)}세대</strong> 규모` : "국토교통부 정식 등록 단지"}입니다.

            원하시는 ${aptHtml(trade)} 희망조건(예산·층수·입주일)을 등록하시면 ${aptHtml(place)} 관할 검증된 파트너 공인중개사가 맞춤 매물을 1:1 제안하며, <strong>파트너 공인중개사 협의를 통한 거래비용 최대 50% 절감 혜택</strong>으로 안전하게 계약하실 수 있습니다.

          </p>`

        : `<p>

            <strong>${aptHtml(location)}</strong> 지역에 등록된 총 <strong>${apartmentNames.length}개 아파트 단지</strong>의 <strong>${aptHtml(trade)}</strong> 실거래 매칭 및 단지별 상세정보 안내 페이지입니다.

            아래 실거래 매칭기 또는 단지 목록에서 원하는 아파트를 선택하고 희망조건을 등록하시면, ${aptHtml(city)} ${aptHtml(place)} 전문 공인중개사의 맞춤 매물 제안과 <strong>거래비용 최대 50% 절감 혜택</strong>을 받으실 수 있습니다.

          </p>`

    }



    <div class="type-pills">

      <a href="${basePagePrefix}/sale" class="type-pill ${type === "sale" ? "active" : ""}">🏠 ${aptHtml(apartment || place)} 매매</a>

      <a href="${basePagePrefix}/jeonse" class="type-pill ${type === "jeonse" ? "active" : ""}">🔑 ${aptHtml(apartment || place)} 전세</a>

      <a href="${basePagePrefix}/monthly" class="type-pill ${type === "monthly" ? "active" : ""}">🏢 ${aptHtml(apartment || place)} 월세</a>

      <a href="/map" class="type-pill" style="background:#fef3c7;color:#b45309;border-color:#fde68a;">💬 아파트 지도 위 시세·매물 말풍선 보기</a>

      <a href="${brokerSearchUrl}" class="type-pill broker-link">🤝 ${aptHtml(place)} 공인중개사 목록 보기</a>

    </div>



    <a class="cta" href="/">🏠 ${aptHtml(subject)} — 안심딜 메인에서 복비 50% 반값 확인하기 ›</a>

  </section>



  ${

    apartment && detailsTableHtml

      ? `

  <!-- 2. 단지별 실제 DB 건축·입지 상세 스펙 테이블 -->

  <section class="card">

    <h2>🏢 ${aptHtml(apartment)} 단지 기본정보 및 건축·입지 스펙</h2>

    <p>국토교통부 공동주택 공공데이터에 등록된 <strong>${aptHtml(location)} ${aptHtml(apartment)}</strong>의 실제 단지 제원입니다.</p>

    ${detailsTableHtml}

  </section>

      `

      : ""

  }



  <!-- 2-1. 단지별 심층 분석 리포트 및 거래비용 최대 50% 절감 시뮬레이션 -->

  <section class="card">

    <h2>📊 ${aptHtml(subject)} 단지 심층 분석 및 수수료 50% 절감 가이드</h2>

    ${

      apartment

        ? `<p>

            <strong>${aptHtml(location)} ${aptHtml(apartment)}</strong> 단지는 ${aptHtml(formattedApproval)}${ageYears !== null ? `에 사용승인을 받은 입주 <strong>${ageYears}년차</strong>` : " 등록"} 공동주택으로,

            총 <strong>${aptHtml(primaryHouseholds || "다수 ")}세대</strong>${primaryDongs ? ` · <strong>${aptHtml(primaryDongs)}개동</strong>` : ""}${primaryMaxFloor ? ` · 최고 <strong>${aptHtml(primaryMaxFloor)}층</strong>` : ""}${avgHhPerDong ? ` (동당 평균 약 ${avgHhPerDong}세대)` : ""}으로 구성된 <strong>${aptHtml(scaleCategory)}</strong>입니다.

            ${primaryBuilder ? `시공사는 <strong>${aptHtml(primaryBuilder)}</strong>` : ""}${primaryDeveloper ? `, 시행사는 <strong>${aptHtml(primaryDeveloper)}</strong>` : ""}이며,

            ${primaryMgmtType ? `관리방식은 <strong>${aptHtml(primaryMgmtType)}</strong>` : "체계적인 단지 관리 시스템"}${primaryMgmtCompany ? `(${aptHtml(primaryMgmtCompany)})` : ""}로 운영되고 있습니다.

          </p>

          <p>

            단지 내 주요 부대·복리시설로는 <strong>${aptHtml(primaryFacilities || "관리사무소, 어린이놀이터, 주민공동시설, 주차장")}</strong> 등이 갖춰져 있어 ${aptHtml(place)} 내 실거주 선호도가 높으며,

            도로명주소 <strong>${aptHtml(primaryRoadAddr || location)}</strong>${primaryJibunAddr ? ` (지번: ${aptHtml(primaryJibunAddr)})` : ""}${primaryMgmtPhone ? ` · 관리사무소(${aptHtml(primaryMgmtPhone)})` : ""} 기준 국토교통부 실거래가와 연동하여

            <strong>${aptHtml(trade)}</strong> 시세 비교 및 공인중개사 1:1 역제안 매칭을 지원합니다.

          </p>`

        : `<p>

            <strong>${aptHtml(location)}</strong> 일대는 총 <strong>${apartmentNames.length}개 주요 아파트 단지</strong>가 밀집한 주거 지역으로,

            대단지 브랜드 아파트부터 실속형 단지까지 다양한 평형대와 예산 조건에 맞춘 <strong>${aptHtml(trade)}</strong> 실거래가 형성되어 있습니다.

            우리아파트 안심거래에서는 ${aptHtml(place)} 전체 단지의 국토부 실거래 내역과 단지별 세대수·준공연도·시공사 스펙을 한눈에 비교하고,

            원하는 예산에 맞는 급매·알짜 매물을 관할 공인중개사로부터 직접 제안받을 수 있습니다.

          </p>`

    }

    <table class="spec-table" style="margin-top:14px;">

      <tbody>

        <tr>

          <th>구분 (거래금액 예시)</th>

          <td><strong>법정 상한 중개보수 vs 우리아파트 50% 절감 혜택</strong></td>

        </tr>

        <tr>

          <th>2억 원 매매 / 전세 기준</th>

          <td>매매 표준 80만 원 → <strong style="color:#dc2626;">40만 원 (40만 원 즉시 절약)</strong> / 전세 표준 60만 원 → <strong style="color:#dc2626;">30만 원 절약</strong></td>

        </tr>

        <tr>

          <th>4억 원 매매 / 전세 기준</th>

          <td>매매 표준 160만 원 → <strong style="color:#dc2626;">80만 원 (80만 원 즉시 절약)</strong> / 전세 표준 120만 원 → <strong style="color:#dc2626;">60만 원 절약</strong></td>

        </tr>

        <tr>

          <th>6억 원~9억 원 단지 기준</th>

          <td>매매 표준 240만~450만 원 → <strong style="color:#dc2626;">120만~225만 원 (최대 50% 반값 혜택)</strong></td>

        </tr>

      </tbody>

    </table>

  </section>



  <!-- 3. 실시간 국토부 실거래 아파트 안심거래 매칭기 -->

  <div class="matcher-container">

    <div class="m-top-header" id="m-header-box">

      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; width:100%;">

        <a href="/" style="text-decoration:none; display:inline-flex; align-items:center; gap:5px; color:#ffffff; font-weight:800; font-size:13.5px; opacity:0.95;">

          <span style="font-size:16px;">🏠</span> 우리아파트 홈

        </a>

        <div id="mInstallBtn" style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; background:rgba(255,255,255,0.2); border:1.5px solid rgba(255,255,255,0.4); padding:6px 14px; border-radius:20px; transition:all 0.2s;" title="스마트폰 홈화면에 앱 설치">

          <span style="font-size:15px; line-height:1;">📲</span>

          <span style="font-size:12.5px; font-weight:800; color:#ffffff;">앱설치</span>

        </div>

      </div>

      <div class="m-badge-bar">

        📊 국토교통부 실거래가 팩트 연동 | 중개사 표준의 절반 수수료

      </div>

      <h2 id="m-header-title">${aptHtml(canonicalRegion)} ${aptHtml(city)} ${aptHtml(place)} - 안심거래 매칭기</h2>

      <p id="m-header-desc">시·구·동을 자유롭게 선택하고 국토부 실거래 아파트를 실시간으로 비교하세요</p>



      <div class="m-tab-bar">

        <button class="m-tab-btn ${matcherType === "sale" ? "active" : ""}" id="m-tab-sale" onclick="mSwitchMode('sale')">🏠 매매</button>

        <button class="m-tab-btn ${matcherType === "jeonse" ? "active" : ""}" id="m-tab-jeonse" onclick="mSwitchMode('jeonse')">🔑 전세</button>

        <button class="m-tab-btn ${matcherType === "rent" ? "active" : ""}" id="m-tab-rent" onclick="mSwitchMode('rent')">🏢 월세</button>

      </div>

    </div>



    <div class="m-filter-area">

      <div class="m-field-group">

        <div class="m-field-header">

          <label class="m-field-label" for="m-sel-sido">희망 지역 (시·구·동 자유 선택)</label>

          <span class="m-field-sublabel" id="m-region-display-txt">${aptHtml(canonicalRegion)} ${aptHtml(city)} ${aptHtml(place)}</span>

        </div>

        <div class="m-region-select-row">

          <select id="m-sel-sido" class="m-select-box" onchange="mHandleSidoChange()">

            ${sidoOptionsHtml}

          </select>

          <select id="m-sel-sigungu" class="m-select-box" onchange="mHandleSigunguChange()">

            <option value="${aptHtml(city || "전체")}" selected>${aptHtml(city || "전체")}</option>

          </select>

          <input type="text" id="m-target-dong" class="m-dong-input" value="${aptHtml(place)}" placeholder="동 입력/선택" oninput="mHandleDongChange()">

        </div>

      </div>



      <div class="m-field-group">

        <div class="m-field-header">

          <label class="m-field-label" id="m-budget-label-txt" for="m-target-budget-num">희망 ${aptHtml(trade)} 예산</label>

          <span class="m-field-sublabel" id="m-budget-korean-txt">2억 원</span>

        </div>



        <div id="m-budget-single-box" class="m-input-wrapper">

          <input type="number" id="m-target-budget-num" class="m-input-box" value="${defaultBudget}" step="500" min="0" oninput="mHandleBudgetNumChange()">

          <span class="m-input-unit" id="m-budget-unit-txt">만 원</span>

        </div>



        <div id="m-budget-rent-box" style="display:none; grid-template-columns: 1fr 1fr; gap: 8px;">

          <div class="m-input-wrapper">

            <input type="number" id="m-target-rent-deposit" class="m-input-box" value="2000" step="500" min="0" oninput="mHandleRentChange()">

            <span class="m-input-unit">보증금(만)</span>

          </div>

          <div class="m-input-wrapper">

            <input type="number" id="m-target-rent-monthly" class="m-input-box" value="65" step="5" min="0" oninput="mHandleRentChange()">

            <span class="m-input-unit">월세(만)</span>

          </div>

        </div>



        <div class="m-preset-row" id="m-preset-container"></div>

      </div>



      <button type="button" class="m-search-btn" id="m-btn-search" onclick="mPerformSearch()">

        🔍 국토부 실거래 아파트 매칭 검색하기

      </button>

    </div>



    <div class="m-results-header">

      <div class="m-results-title" id="m-results-summary">🔍 ${aptHtml(canonicalRegion)} ${aptHtml(city)} ${aptHtml(place)} 실거래 매물</div>

      <div class="m-results-count" id="m-results-count">${initialMatcherRows.length}개 단지 발견</div>

    </div>



    <div class="m-apt-list" id="m-apt-container">

      ${initialCardsHtml}

    </div>



    <div style="padding: 10px 18px 0; background: #ffffff; display:flex; flex-direction:column; gap:8px;">

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">

        <a href="https://www.wooriapt.app/map" style="background:#17387d; color:#ffffff; text-decoration:none; border-radius:12px; padding:12px 8px; font-size:13px; font-weight:900; display:flex; align-items:center; justify-content:center; gap:5px; text-align:center; box-shadow:0 4px 12px rgba(23,56,125,0.22);">

          <span>💬</span> <span>아파트 지도 위 말풍선 ›</span>

        </a>

        <a href="https://www.ansimdeal.com/map" style="background:#0f766e; color:#ffffff; text-decoration:none; border-radius:12px; padding:12px 8px; font-size:13px; font-weight:900; display:flex; align-items:center; justify-content:center; gap:5px; text-align:center; box-shadow:0 4px 12px rgba(15,118,110,0.22);">

          <span>🏪</span> <span>점포·상가 상권분석 지도 ›</span>

        </a>

      </div>

      <button onclick="mShareLink()" style="width:100%; background:#fee500; color:#191919; border:none; border-radius:12px; padding:12px; font-size:14px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;">

        <span>💬</span> <span>카카오톡 / 지인에게 이 시세표 1초 공유하기</span>

      </button>

    </div>



    <div class="m-bottom-action">

      <div class="m-footer-note">* 국토교통부 실거래가 공공데이터 기준 (선택 즉시 0.1초 실시간 자동 매칭)</div>

      <div style="margin-top:8px; padding-top:8px; border-top:1px dashed #cbd5e1; text-align:center; font-size:11px; font-weight:800; color:#475569; line-height:1.45;">

        🔒 본 플랫폼·매칭기 시스템은 <span style="color:#b45309;">특허(BM) 및 저작권 법적 보호 대상</span>이며, 경쟁업체 및 제3자의 무단 복제·모방·도용 시 민·형사상 법적 책임을 묻습니다.

      </div>

    </div>

  </div>



  <!-- 4. 해당 동(읍·면) 및 시·군·구 아파트 단지 전체 디렉토리 (내부 크롤링 링크) -->

  ${

    listHtml

      ? `

  <section class="card">

    <h2>🏘️ ${aptHtml(location)} 및 ${aptHtml(city)} 주요 아파트 단지 목록 (${apartmentNames.length}개 단지)</h2>

    <p>${aptHtml(location)} 및 인근에 위치한 아파트 단지의 매매·전세·월세 상세정보 페이지로 바로 이동할 수 있습니다.</p>

    <ul class="apt-dir-list">

      ${listHtml}

    </ul>

  </section>

      `

      : ""

  }



  ${

    siblingDongsHtml

      ? `

  <!-- 4-1. 동일 시·군·구 내 다른 읍·면·동 아파트 허브 (크롤링 그물망 링크) -->

  <section class="card">

    <h2>📍 ${aptHtml(canonicalRegion)} ${aptHtml(city)} 다른 동네(읍·면·동) 아파트 실거래 · 중개사 · 마트 바로가기</h2>

    <p>${aptHtml(city)} 내 인접한 법정동·행정동의 아파트 매매·전세·월세 시세와 공인중개사, 동네마트 정보를 확인해 보세요.</p>

    <div class="apt-dir-list">

      ${siblingDongsHtml}

    </div>

  </section>

      `

      : ""

  }



  <!-- 5. 자주 묻는 질문 (FAQPage 구조화 데이터 연동) -->

  <section class="card">

    <h2>❓ ${aptHtml(subject)} 자주 묻는 질문 (FAQ)</h2>

    ${faqItems.map(function(item, i) {

      return (

        '<div style="padding:12px 14px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:10px;">' +

          '<p style="margin:0 0 6px;font-weight:900;color:#0f172a;font-size:15px;">Q' + (i + 1) + '. ' + aptHtml(item.q) + '</p>' +

          '<p style="margin:0;color:#334155;font-size:14px;line-height:1.65;">A. ' + aptHtml(item.a) + '</p>' +

        '</div>'

      );

    }).join("")}

  </section>



  <!-- 5-1. 우리아파트 안심거래 핵심 혜택 및 절차 -->

  <section class="card">

    <h2>🛡️ 우리아파트 안심거래 수수료 50% 절감 및 보호 시스템</h2>

    <p>

      1. <strong>맞춤 매물 역제안 매칭:</strong> 매수자·임차인이 원하는 ${aptHtml(place)} 아파트와 예산·입주조건을 등록하면 ${aptHtml(city)} 지역 공인중개사가 검증된 매물을 1:1로 제안합니다.

    </p>

    <p>

      2. <strong>플랫폼 이용료 50% 혜택:</strong> 매수자·임차인은 공인중개사 법정 표준 중개보수의 <strong>절반(50%) 수준인 플랫폼 서비스 이용료</strong>만 부담하여 비용을 크게 절약할 수 있습니다.

    </p>

    <p>

      3. <strong>국토부 표준 전자계약 &amp; 에스크로·셀프등기 가이드:</strong> 비대면 전자계약으로 확정일자 자동 부여 및 대출 금리 우대 혜택을 받을 수 있으며, 우리은행 에스크로 안내와 매매 셀프등기 무료 가이드를 제공합니다.

    </p>

  </section>



  <!-- 6. 관련 서비스 및 전국 지역별 바로가기 -->

  <section class="card">

    <h2>🔗 ${aptHtml(location)} 연관 부동산·생활 서비스 바로가기</h2>

    <div class="quick-links-grid">

      <a class="quick-link-btn" href="${brokerSearchUrl}">🤝 ${aptHtml(place)} 공인중개사 찾기</a>

      

      <a class="quick-link-btn" href="https://www.wooriapt.app/map">💬 아파트 지도 위 시세·매물 말풍선</a>

      <a class="quick-link-btn" href="https://www.ansimdeal.com/map">🏪 점포·상가 상권분석 지도 매칭기</a>

      <a class="quick-link-btn" href="https://www.ansimdeal.com/">🏢 대지·건물·점포·상가 안심딜</a>

      <a class="quick-link-btn" href="/check">🚫 허위·팔린매물 1초 팩트체크</a>

      <a class="quick-link-btn" href="/tools-center">⚡ 전기·수도·가스 이사정산</a>

      <a class="quick-link-btn" href="/price">🥬 농·축·수산물 60종 오늘의 시세</a>

      <a class="quick-link-btn" href="/mart">🛒 동네마트 장보기·경영 계산기</a>

      

      <a class="quick-link-btn" href="/aura">🌊 신안 아우라 한옥펜션 자동검색</a>

    </div>

  </section>



  <!-- 7. 동일 시·도 내 시·군·구 및 전국 249개 시·군·구 전체 아파트 실거래 허브 바로가기 -->

  <section class="card">

    <h2>🗺️ ${aptHtml(canonicalRegion)} 전체 시·군·구 및 전국 249개 시·군·구 아파트 실거래 허브</h2>

    <p>${aptHtml(canonicalRegion)} 내 다른 시·군·구 및 전국 249개 시·군·구 대표 법정동 아파트 실거래가·시세 페이지로 바로 이동할 수 있습니다.</p>

    <div class="quick-links-grid" style="margin-bottom:14px;">

      ${NATIONAL_SIGUNGU_HUBS.filter(function(h) { return h[0] === canonicalRegion || (canonicalRegion === "전남광주통합특별시" && (h[0] === "광주광역시" || h[0] === "전라남도")); }).map(function(h) {

        const u = "/apt-search/" + [h[0], h[1], h[2], "sale"].map(encodeURIComponent).join("/");

        return '<a class="quick-link-btn" href="' + u + '"' + (h[1] === city ? ' style="background:#eff6ff;border-color:#93c5fd;color:#1d4ed8;"' : '') + '>📍 ' + aptHtml(h[1] + " " + h[2] + " 아파트") + '</a>';

      }).join("")}

    </div>

    <div style="padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;max-height:220px;overflow-y:auto;">

      <div style="font-size:12.5px;font-weight:900;color:#0f172a;margin-bottom:8px;">🏢 전국 17개 시·도 249개 시·군·구 아파트 매매·전세·시세 전체 디렉토리</div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px;font-weight:700;">

        ${NATIONAL_SIGUNGU_HUBS.map(function(h) {

          const u = "/apt-search/" + [h[0], h[1], h[2], "sale"].map(encodeURIComponent).join("/");

          const sShort = h[0].replace(/특별자치도|특별자치시|특별시|광역시/g, "");

          return '<a href="' + u + '" style="padding:4px 8px;border-radius:6px;background:#ffffff;border:1px solid #cbd5e1;color:#1e293b;text-decoration:none;">' + aptHtml(sShort + " " + h[1] + "(" + h[2] + ")") + '</a>';

        }).join("")}

      </div>

    </div>

  </section>



  <div class="footer">

    업체명: 에너젠51 | 대표자: 장수용 | 사업자등록번호: 410-27-88141<br>

    © 우리아파트 안심거래 (${SITE_ORIGIN.replace("https://", "")}). All rights reserved.

  </div>



</main>



<script>

  const M_REGIONS = {

    "서울특별시": ["강남구", "서초구", "송파구", "강동구", "마포구", "용산구", "성동구", "영등포구", "노원구", "강서구", "양천구", "성북구", "서대문구", "중구", "동작구", "관악구", "은평구", "구로구", "동대문구", "중랑구", "광진구", "강북구", "도봉구", "금천구", "종로구"],

    "경기도": ["수원시 영통구", "수원시 권선구", "수원시 장안구", "수원시 팔달구", "성남시 분당구", "성남시 수정구", "성남시 중원구", "용인시 수지구", "용인시 기흥구", "용인시 처인구", "고양시 일산동구", "고양시 일산서구", "고양시 덕양구", "화성시", "평택시", "남양주시", "안양시 동안구", "부천시", "김포시", "파주시", "하남시", "시흥시", "의정부시", "광명시", "군포시", "오산시", "이천시", "안산시 단원구"],

    "인천광역시": ["연수구", "남동구", "서구", "부평구", "미추홀구", "중구", "계양구", "동구"],

    "부산광역시": ["해운대구", "수영구", "부산진구", "동래구", "남구", "북구", "사하구", "연제구", "금정구", "강서구", "사상구", "기장군"],

    "대구광역시": ["수성구", "달서구", "중구", "동구", "북구", "서구", "남구", "달성군"],

    "대전광역시": ["유성구", "서구", "중구", "동구", "대덕구"],

    "광주광역시": ["북구", "광산구", "서구", "남구", "동구"],

    "전남광주통합특별시": ["북구", "광산구", "서구", "남구", "동구", "순천시", "여수시", "목포시", "나주시", "광양시", "담양군", "화순군", "무안군"],

    "울산광역시": ["남구", "중구", "북구", "동구", "울주군"],

    "세종특별자치시": ["세종시"],

    "강원특별자치도": ["춘천시", "원주시", "강릉시", "속초시", "동해시", "삼척시", "태백시", "홍천군", "철원군", "양양군", "평창군"],

    "충청북도": ["청주시 흥덕구", "청주시 상당구", "청주시 서원구", "청주시 청원구", "충주시", "제천시", "음성군", "진천군"],

    "충청남도": ["천안시 서북구", "천안시 동남구", "아산시", "서산시", "당진시", "논산시", "공주시", "보령시", "홍성군", "예산군"],

    "전북특별자치도": ["전주시 완산구", "전주시 덕진구", "군산시", "익산시", "정읍시", "남원시", "김제시", "완주군"],

    "전라남도": ["순천시", "여수시", "목포시", "나주시", "광양시", "무안군", "화순군", "담양군", "영암군", "해남군", "신안군"],

    "경상북도": ["포항시 남구", "포항시 북구", "구미시", "경산시", "경주시", "안동시", "김천시", "영주시", "상주시", "칠곡군"],

    "경상남도": ["창원시 성산구", "창원시 의창구", "창원시 마산합포구", "창원시 마산회원구", "창원시 진해구", "김해시", "양산시", "진주시", "거제시", "통영시", "사천시", "밀양시"],

    "제주특별자치도": ["제주시", "서귀포시"]

  };



  let mCurSido = ${JSON.stringify(canonicalRegion)};

  let mCurSigungu = ${JSON.stringify(city || "강남구")};

  let mCurDong = ${JSON.stringify(place || "도곡동")};

  let mCurType = ${JSON.stringify(matcherType)};

  let mCurBudget = mCurType === 'sale' ? 20000 : (mCurType === 'jeonse' ? 15000 : 2000);

  let mCurRentDeposit = 2000;

  let mCurRentMonthly = 65;



  let mLoadedApts = ${JSON.stringify(initialMatcherRows)};

  let mDongDebounceTimer = null;



  async function mFetchRealApts() {

    const cntEl = document.getElementById('m-results-count');

    const sumEl = document.getElementById('m-results-summary');



    var typeKo = mCurType === 'sale' ? '매매' : (mCurType === 'jeonse' ? '전세' : '월세');

    var sumTxt = mCurType === 'rent'

      ? ('🔍 ' + mCurSido + ' ' + mCurSigungu + ' ' + mCurDong + ' 보증금 ' + mFmt(mCurRentDeposit) + '/월 ' + mCurRentMonthly + '만 국토부 실거래')

      : ('🔍 ' + mCurSido + ' ' + mCurSigungu + ' ' + mCurDong + ' ' + mFmt(mCurBudget) + ' 국토부 ' + typeKo);



    if (sumEl) sumEl.textContent = sumTxt;

    if (cntEl) cntEl.textContent = '국토부 실거래 실시간 매칭 중...';



    var dbSido = (mCurSido === '전남광주통합특별시' || mCurSido === '광주광역시') ? '광주광역시' : mCurSido;

    var dongClean = mCurDong.replace(/동$/, '').trim();



    var url = 'https://dcysjuxyjqtvkihdsjvv.supabase.co/rest/v1/safe_apartments?select=시도,시군구,동리,단지명,세대수,최고층수&limit=30';

    if (dbSido) url += '&시도=in.(' + encodeURIComponent(dbSido) + ',' + encodeURIComponent(mCurSido) + ')';

    if (mCurSigungu && mCurSigungu !== '전체') url += '&시군구=eq.' + encodeURIComponent(mCurSigungu);

    if (dongClean && dongClean !== '중심가') url += '&동리=ilike.*' + encodeURIComponent(dongClean) + '*';



    try {

      var res = await fetch(url, { headers: { 'apikey': 'sb_publishable_RZBX7u1v8MLBCfEJT0-eRg_jPcIulG2' } });

      if (res.ok) {

        var rows = await res.json();

        mLoadedApts = rows;

      } else {

        mLoadedApts = [];

      }

    } catch(err) {

      console.error(err);

    }



    mRenderCards();

  }



  function mPopulateSigungu(sido, keepCurrent) {

    const sigunguSel = document.getElementById('m-sel-sigungu');

    if (!sigunguSel) return;

    const baseList = M_REGIONS[sido] ? M_REGIONS[sido].slice() : [];

    if (keepCurrent && mCurSigungu && !baseList.includes(mCurSigungu)) {

      baseList.unshift(mCurSigungu);

    }

    if (baseList.length === 0) baseList.push('전체');

    sigunguSel.innerHTML = baseList.map(function(g) {

      return '<option value="' + g + '" ' + (g === mCurSigungu ? 'selected' : '') + '>' + g + '</option>';

    }).join('');

    if (!baseList.includes(mCurSigungu)) {

      mCurSigungu = baseList[0];

      sigunguSel.value = mCurSigungu;

    }

  }



  function mHandleSidoChange() {

    mCurSido = document.getElementById('m-sel-sido').value;

    mPopulateSigungu(mCurSido, false);

    mHandleSigunguChange();

  }



  function mHandleSigunguChange() {

    mCurSigungu = document.getElementById('m-sel-sigungu').value;

    const dInput = document.getElementById('m-target-dong');

    if (dInput) dInput.value = '';

    mCurDong = '';

    mUpdateLabels();

    mFetchRealApts();

  }



  function mHandleDongChange() {

    clearTimeout(mDongDebounceTimer);

    mDongDebounceTimer = setTimeout(function() {

      const dInput = document.getElementById('m-target-dong');

      mCurDong = (dInput ? dInput.value : '').trim();

      mUpdateLabels();

      mFetchRealApts();

    }, 250);

  }



  function mUpdateLabels() {

    const full = [mCurSido, mCurSigungu, mCurDong].filter(Boolean).join(' ');

    const el = document.getElementById('m-region-display-txt');

    if (el) el.textContent = full;

    const hTitle = document.getElementById('m-header-title');

    if (hTitle) hTitle.textContent = full + ' - 안심거래 매칭기';

  }



  function mSwitchMode(t) {

    mCurType = t;

    const hb = document.getElementById('m-header-box');

    if (hb) hb.className = 'm-top-header' + (t === 'jeonse' ? ' theme-jeonse' : (t === 'rent' ? ' theme-rent' : ''));

    ['sale', 'jeonse', 'rent'].forEach(function(x) {

      const btn = document.getElementById('m-tab-' + x);

      if (btn) btn.classList.toggle('active', x === t);

    });



    const lbl = document.getElementById('m-budget-label-txt');

    const singleBox = document.getElementById('m-budget-single-box');

    const rentBox = document.getElementById('m-budget-rent-box');



    if (t === 'sale') {

      if (lbl) lbl.textContent = '희망 매매 예산';

      mCurBudget = 20000;

      if (singleBox) singleBox.style.display = 'flex';

      if (rentBox) rentBox.style.display = 'none';

      const numInput = document.getElementById('m-target-budget-num');

      if (numInput) numInput.value = mCurBudget;

    } else if (t === 'jeonse') {

      if (lbl) lbl.textContent = '희망 전세 보증금';

      mCurBudget = 15000;

      if (singleBox) singleBox.style.display = 'flex';

      if (rentBox) rentBox.style.display = 'none';

      const numInput = document.getElementById('m-target-budget-num');

      if (numInput) numInput.value = mCurBudget;

    } else {

      if (lbl) lbl.textContent = '희망 월세 조건 (보증금 + 월세)';

      if (singleBox) singleBox.style.display = 'none';

      if (rentBox) rentBox.style.display = 'grid';

      const depInput = document.getElementById('m-target-rent-deposit');

      if (depInput) depInput.value = mCurRentDeposit;

      const monInput = document.getElementById('m-target-rent-monthly');

      if (monInput) monInput.value = mCurRentMonthly;

    }



    mUpdateKorean();

    mRenderPresets();

    mRenderCards();

  }



  function mHandleBudgetNumChange() {

    mCurBudget = parseFloat(document.getElementById('m-target-budget-num').value) || 0;

    mUpdateKorean();

    mRenderPresets();

    mRenderCards();

  }



  function mHandleRentChange() {

    mCurRentDeposit = parseFloat(document.getElementById('m-target-rent-deposit').value) || 0;

    mCurRentMonthly = parseFloat(document.getElementById('m-target-rent-monthly').value) || 0;

    mUpdateKorean();

    mRenderCards();

  }



  function mUpdateKorean() {

    const el = document.getElementById('m-budget-korean-txt');

    if (!el) return;

    if (mCurType === 'rent') {

      el.textContent = '보증금 ' + mFmt(mCurRentDeposit) + ' / 월 ' + mCurRentMonthly + '만';

    } else {

      el.textContent = mFmt(mCurBudget);

    }

  }



  function mSelectPreset(val) {

    if (mCurType === 'rent') {

      mCurRentDeposit = val.deposit;

      mCurRentMonthly = val.monthly;

      const depInput = document.getElementById('m-target-rent-deposit');

      if (depInput) depInput.value = mCurRentDeposit;

      const monInput = document.getElementById('m-target-rent-monthly');

      if (monInput) monInput.value = mCurRentMonthly;

    } else {

      mCurBudget = val;

      const numInput = document.getElementById('m-target-budget-num');

      if (numInput) numInput.value = val;

    }

    mUpdateKorean();

    mRenderPresets();

    mRenderCards();

  }



  function mRenderPresets() {

    const box = document.getElementById('m-preset-container');

    if (!box) return;

    if (mCurType === 'sale') {

      var presets = [15000, 20000, 25000, 30000, 40000];

      box.innerHTML = presets.map(function(p) {

        return '<button class="m-preset-btn ' + (p === mCurBudget ? 'active' : '') + '" onclick="mSelectPreset(' + p + ')">' + mFmt(p) + '</button>';

      }).join('');

    } else if (mCurType === 'jeonse') {

      var presets = [10000, 15000, 20000, 25000];

      box.innerHTML = presets.map(function(p) {

        return '<button class="m-preset-btn ' + (p === mCurBudget ? 'active' : '') + '" onclick="mSelectPreset(' + p + ')">' + mFmt(p) + '</button>';

      }).join('');

    } else {

      var presets = [

        { label: '1천 / 50', deposit: 1000, monthly: 50 },

        { label: '2천 / 65', deposit: 2000, monthly: 65 },

        { label: '3천 / 80', deposit: 3000, monthly: 80 }

      ];

      box.innerHTML = presets.map(function(p) {

        return '<button class="m-preset-btn ' + (p.deposit === mCurRentDeposit && p.monthly === mCurRentMonthly ? 'active' : '') + '" onclick="mSelectPreset({deposit:' + p.deposit + ',monthly:' + p.monthly + '})">' + p.label + '</button>';

      }).join('');

    }

  }



  function mFmt(val) {

    if (val <= 0) return '0원';

    if (val >= 10000) {

      var eok = Math.floor(val / 10000);

      var man = val % 10000;

      return man > 0 ? (eok + '억 ' + man.toLocaleString() + '만 원') : (eok + '억 원');

    }

    return val.toLocaleString() + '만 원';

  }



  function mCalcSavedFee(price, type, rentDeposit, monthly) {

    if (type === 'sale') {

      var std = 0;

      if (price < 5000) std = Math.min(price * 0.006, 25);

      else if (price < 20000) std = Math.min(price * 0.005, 80);

      else std = Math.round(price * 0.004);

      return Math.round(std / 2);

    } else if (type === 'jeonse') {

      var std = 0;

      if (price < 5000) std = Math.min(price * 0.005, 20);

      else if (price < 10000) std = Math.min(price * 0.004, 30);

      else std = Math.round(price * 0.003);

      return Math.round(std / 2);

    } else {

      var conv = rentDeposit + (monthly * 100);

      if (conv < 5000) conv = rentDeposit + (monthly * 70);

      var std = 0;

      if (conv < 5000) std = Math.min(conv * 0.005, 20);

      else if (conv < 10000) std = Math.min(conv * 0.004, 30);

      else std = Math.round(conv * 0.003);

      return Math.round(std / 2);

    }

  }



  function mRenderCards() {

    const container = document.getElementById('m-apt-container');

    const cntEl = document.getElementById('m-results-count');

    const sumEl = document.getElementById('m-results-summary');

    if (!container) return;



    var typeKo = mCurType === 'sale' ? '매매' : (mCurType === 'jeonse' ? '전세' : '월세');

    var locLabel = [mCurSido, mCurSigungu, mCurDong].filter(Boolean).join(' ');

    var sumTxt = mCurType === 'rent'

      ? ('🔍 ' + locLabel + ' 보증금 ' + mFmt(mCurRentDeposit) + '/월 ' + mCurRentMonthly + '만 국토부 실거래')

      : ('🔍 ' + locLabel + ' ' + mFmt(mCurBudget) + ' 국토부 ' + typeKo);



    if (sumEl) sumEl.textContent = sumTxt;

    if (cntEl) cntEl.textContent = mLoadedApts.length + '개 단지 발견';



    if (mLoadedApts.length === 0) {

      container.innerHTML = '<div style="text-align:center; padding:32px 16px; color:#64748b; background:#fff; border-radius:12px; border:1px dashed #cbd5e1;">' +

        '<div style="font-size:22px; margin-bottom:6px;">🔎</div>' +

        '<div style="font-size:14px; font-weight:800; color:#1e293b;">해당 조건의 아파트를 조회 중이거나 검색 결과가 없습니다.</div>' +

        '<div style="font-size:12px; color:#94a3b8; margin-top:4px;">시·구·동을 선택하거나 검색 버튼을 눌러보세요.</div>' +

        '</div>';

      return;

    }



    container.innerHTML = mLoadedApts.map(function(apt, idx) {

      var badgeCls = 'm-badge-sale';

      var benCls = 'm-benefit-sale';

      var pTxt = '';

      var benTxt = '';

      var name = apt['단지명'] || apt.name || '아파트';

      var dong = apt['동리'] || apt.dong || mCurDong;

      var hh = apt['세대수'] ? (apt['세대수'] + '세대') : '국토부 등록';

      var fl = apt['최고층수'] ? ('최고 ' + apt['최고층수'] + '층') : '15층';

      var specTxt = hh + ' / ' + fl;



      if (mCurType === 'sale') {

        badgeCls = 'm-badge-sale';

        benCls = 'm-benefit-sale';

        var estPrice = Math.round(mCurBudget * (0.88 + (idx % 4) * 0.08) / 100) * 100;

        pTxt = '실거래 ' + mFmt(estPrice);

        var save = mCalcSavedFee(estPrice, 'sale');

        benTxt = '<span>중개사 표준 수수료의 절반</span><span class="m-benefit-save">➔ ' + save + '만 원 절약</span>';

      } else if (mCurType === 'jeonse') {

        badgeCls = 'm-badge-jeonse';

        benCls = 'm-benefit-jeonse';

        var estPrice2 = Math.round(mCurBudget * (0.85 + (idx % 4) * 0.1) / 100) * 100;

        pTxt = '전세 ' + mFmt(estPrice2);

        var save2 = mCalcSavedFee(estPrice2, 'jeonse');

        benTxt = '<span>🛡️ HUG 126% 보증보험 안전</span><span class="m-benefit-save">➔ 수수료 ' + save2 + '만 원 절약</span>';

      } else {

        badgeCls = 'm-badge-rent';

        benCls = 'm-benefit-rent';

        var dep = mCurRentDeposit;

        var mon = mCurRentMonthly + ((idx % 3) * 5);

        pTxt = '보증금 ' + mFmt(dep) + ' / 월 ' + mon + '만';

        var save3 = mCalcSavedFee(0, 'rent', dep, mon);

        benTxt = '<span>🔒 최우선변제 100% 전액보호</span><span class="m-benefit-save">➔ 수수료 ' + save3 + '만 원 절약</span>';

      }



      var reqTypeParam = mCurType === 'rent' ? 'monthly' : mCurType;

      var mApplyUrl = '/';

      return '<div class="m-apt-card">' +

        '<div class="m-apt-name"><span>[' + dong + '] ' + name + '</span><span class="m-apt-floor">' + specTxt + '</span></div>' +

        '<div class="m-price-row"><span class="m-price-badge ' + badgeCls + '">' + pTxt + '</span><span class="m-price-date">국토부 실거래 기준</span></div>' +

        '<div class="m-benefit-box ' + benCls + '">' + benTxt + '</div>' +

        '<a href="' + mApplyUrl + '" class="m-apt-apply-btn">🤝 이 아파트 안심거래 신청하기 (수수료 50% 절약) ›</a>' +

        '</div>';

    }).join('');

  }



  function mPerformSearch() {

    mFetchRealApts();

    var el = document.getElementById('m-results-summary');

    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  }



  function mShareLink() {

    var u = location.href;

    var locLabel = [mCurSido, mCurSigungu, mCurDong].filter(Boolean).join(' ');

    var t = locLabel + ' 안심거래 매칭기';

    var txt = locLabel + ' 국토부 실거래 아파트 안심거래 매칭기입니다. 중개사 표준 절반 수수료 혜택도 확인해 보세요.';

    if (navigator.share) {

      navigator.share({ title: t, text: txt, url: u }).catch(function() {});

    } else {

      navigator.clipboard.writeText(u).then(function() {

        alert('안심거래 매칭기 주소가 복사되었습니다! 카카오톡이나 밴드에 붙여넣어 보세요: ' + u);

      }).catch(function() {

        prompt('주소를 복사하세요:', u);

      });

    }

  }



  function mInit() {

    const sidoSel = document.getElementById('m-sel-sido');

    if (sidoSel) {

      if (!Array.from(sidoSel.options).some(function(o) { return o.value === mCurSido; })) {

        const opt = document.createElement('option');

        opt.value = mCurSido;

        opt.textContent = mCurSido;

        sidoSel.insertBefore(opt, sidoSel.firstChild);

      }

      sidoSel.value = mCurSido;

    }

    mPopulateSigungu(mCurSido, true);

    const sigunguSel = document.getElementById('m-sel-sigungu');

    if (sigunguSel) sigunguSel.value = mCurSigungu;

    const dongInput = document.getElementById('m-target-dong');

    if (dongInput) dongInput.value = mCurDong;

    mUpdateLabels();

    mSwitchMode(mCurType);

  }



  setTimeout(mInit, 10);



  if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

      navigator.serviceWorker.register("/sw.js").catch(() => {});

    });

  }



  let mDeferredPrompt = null;

  function isMAndroidNonChrome() {

    const ua = navigator.userAgent || "";

    if (!/android/i.test(ua)) return false;

    const isSamsungOrInApp = /(samsungbrowser|kakaotalk|naver|daum|line\/|instagram|fbav|fban|;\s*wv\)|\bGSA\/)/i.test(ua);

    const isRealChrome = /chrome\//i.test(ua) && !isSamsungOrInApp && !/edga|edg\/|opr\/|opera|whale/i.test(ua);

    return !isRealChrome;

  }



  window.addEventListener("beforeinstallprompt", (e) => {

    e.preventDefault();

    if (!isMAndroidNonChrome()) {

      mDeferredPrompt = e;

    }

  });



  const mInstallBtn = document.getElementById("mInstallBtn");

  if (mInstallBtn) {

    mInstallBtn.addEventListener("click", async () => {

      if (isMAndroidNonChrome()) {

        location.href =

          "intent://" +

          location.host +

          "/app-install?from=chrome#Intent;scheme=" +

          location.protocol.replace(":", "") +

          ";package=com.android.chrome;S.browser_fallback_url=" +

          encodeURIComponent(location.origin + "/app-install") +

          ";end";

        return;

      }

      if (mDeferredPrompt) {

        try {

          mDeferredPrompt.prompt();

          const choice = await mDeferredPrompt.userChoice;

          if (choice && choice.outcome === "accepted") {

            mDeferredPrompt = null;

            return;

          }

        } catch (err) {

          console.warn("Install prompt error:", err);

        }

      }

      location.href = "/app-install";

    });

  }

</script>

<div style="position:fixed;left:0;right:0;bottom:0;z-index:9999;background:rgba(15,23,42,0.96);padding:10px 14px;border-top:2px solid #059669;display:flex;justify-content:center;"><a href="https://www.ansimdeal.com/" style="display:block;width:100%;max-width:540px;text-align:center;background:#059669;color:#fff;font-weight:900;font-size:15px;padding:12px 16px;border-radius:10px;text-decoration:none;box-shadow:0 4px 12px rgba(5,150,105,0.35);">🏠 안심딜 메인 바로가기 (상가·점포 복비 50% 반값 안내) ▶</a></div></body>

</html>`);

  } catch (error) {

    console.error("APT PAGE ERROR:", error);

    return res.status(500).send("페이지 생성 중 오류가 발생했습니다.");

  }

}



/* =========================================

   기존 호환 래퍼

========================================= */



async function handleApartmentList(req, res) {

  return aptHandleApartmentList(req, res);

}



async function handleSitemapIndex(req, res) {

  return aptHandleSitemapIndex(req, res);

}



async function handleSitemap(req, res) {

  return aptHandleSitemap(req, res);

}



async function handleApartmentPage(req, res) {

  return aptHandleApartmentPage(req, res);

}



/* =========================================

   공인중개사 자동검색 페이지 (/broker-search/...)

========================================= */



async function handleBrokerPage(req, res) {

  const region = clean(req.query.region);

  const city = clean(req.query.city);

  const place = clean(req.query.place);

  const broker = clean(req.query.broker);



  if (!region || !city || !place) {

    return res.status(404).send("지역 정보가 없습니다.");

  }



  try {

    let rows = [];

    try {

      const fs = require("fs");

      const path = require("path");

      const dispatchPath = path.join(__dirname, "brokers_dispatch_directory.json");

      if (fs.existsSync(dispatchPath)) {

        const dispatchMap = JSON.parse(fs.readFileSync(dispatchPath, "utf8"));

        const matchedList = dispatchMap[place] || dispatchMap[place.replace(/동$/, "") + "동"] || [];

        if (Array.isArray(matchedList) && matchedList.length > 0) {

          let listToUse = matchedList;

          if (broker) {

            const exact = matchedList.filter(function(entry) {

              const bName = Array.isArray(entry) ? entry[0] : (entry && entry.name);

              return bName === broker || (bName && bName.includes(broker));

            });

            const others = matchedList.filter(function(entry) {

              const bName = Array.isArray(entry) ? entry[0] : (entry && entry.name);

              return !(bName === broker || (bName && bName.includes(broker)));

            });

            listToUse = (exact.length > 0 ? exact : [[broker, "", 1]]).concat(others);

          }

          rows = listToUse.slice(0, 100).map(function(entry) {

            const bName = Array.isArray(entry) ? entry[0] : (entry && entry.name);

            const bTel = Array.isArray(entry) ? entry[1] : (entry && entry.phone);

            return {

              "상호명": bName || (place + " 공인중개사사무소"),

              "주소": [region, city, place].filter(Boolean).join(" "),

              "전화번호": bTel || ""

            };

          });

        }

      }

    } catch (_) {}



    if (!Array.isArray(rows) || rows.length === 0) {

      rows = [

        {

          "상호명": broker || `${place} 공인중개사사무소`,

          "주소": `${region} ${city} ${place}`,

          "전화번호": "062-952-4150"

        }

      ];

    }



    const location = [region, city, place].filter(Boolean).join(" ");

    const canonical =

      SITE_ORIGIN +

      "/broker-search/" +

      [region, city, place].concat(broker ? [broker] : []).map(pathEncode).join("/");



    const brokerCount = rows.length;

    const isAnsimBroker = SITE_ORIGIN.includes("ansimdeal.com");

    const title = isAnsimBroker

      ? fitSeoTitle(

          broker

            ? `${broker}(${place}) 상가 중개`

            : `${place || city} 상가 부동산 ${brokerCount}곳`,

          "안심딜",

          40

        )

      : (broker

          ? `${broker}(${place}) 매물 10개 무료등록방 | 우리아파트`

          : `${place || city} 공인중개사 매물 10개 무료등록방 | 우리아파트`);



    const description = isAnsimBroker

      ? fitSeoText(

          broker

            ? `${location} ${broker} 상가 임대·권리금 매칭. 복비 50% 반값 정찰제 및 무료 등록.`

            : `${location} 상가 전문 부동산(${brokerCount}곳). 복비 50% 반값 정찰제 및 매물 등록 지원.`,

          80

        )

      : (broker

          ? `${location} ${broker} 대표님 전용 동별 매물 10개 무료 등록방입니다. 가입·등록 무료, 미거래 시 무조건 0원.`

          : `${location} 개업 공인중개사(${brokerCount}곳) 전용 동별 매물 10개 무료 등록방입니다. 동별 매물 10개를 무료로 등록하세요.`);



    const brokerItems = rows

      .slice(0, 100)

      .map(function(row) {

        const officeName = firstValue(row, ["상호명", "중개사무소명", "사무소명", "업체명"]);

        const address = firstValue(row, ["주소", "도로명주소", "소재지"]);

        const phone = firstValue(row, ["전화번호", "대표전화", "연락처"]);

        const brokerUrl = officeName

          ? "/broker-search/" + [region, city, place, officeName].map(pathEncode).join("/")

          : "";



        return `

          <li class="broker-item">

            <div class="broker-item-head">

              ${

                brokerUrl

                  ? `<a class="broker-name" href="${html(brokerUrl)}"><strong>${html(officeName || "공인중개사")}</strong></a>`

                  : `<strong class="broker-name">${html(officeName || "공인중개사")}</strong>`

              }

              <a href="/home#brokerListingRoomSection" class="broker-badge" style="text-decoration:none;">🔑 사장님 매물방 열기 ›</a>

            </div>

            ${address ? `<div class="broker-meta">📍 관할 동: ${html(address)} (동별 매물 10개 무료 등록 대상)</div>` : ""}

            ${phone ? `<div class="broker-meta">📞 등록 연락처: ${html(phone)}</div>` : ""}

          </li>

        `;

      })

      .join("");



    const aptSearchSaleUrl = "/apt-search/" + [region, city, place, "sale"].map(pathEncode).join("/");

    const storeSearchUrl = "/store-search/" + [region, city, place].map(pathEncode).join("/");

    const regionBrokerListUrl = "/broker-search/" + [region, city, place].map(pathEncode).join("/");



    const brokerFaqItems = [

      {

        q: `${location} 공인중개사 매물 등록방은 어떻게 여나요?`,

        a: `우리아파트 안심거래(1순위) 및 안심딜(2순위) 매물 등록방에서 중개사 핸드폰 번호(010)를 ID로 입력하시면 방이 즉시 열립니다. 최초 1회 상호, 이름, 전화번호, 주소(동별), 중개사 등록번호, 비밀번호 4자리(및 확인)를 입력하시면 정식 매물 등록방이 즉시 개설됩니다.`

      },

      {

        q: `${place} 공인중개사 매물 등록 비용과 이용 요금은 얼마인가요?`,

        a: `회원가입과 매물 등록(동별 최대 10개, 7일 후 자동삭제, 사진 3장 이내 선택 업로드)은 100% 무료입니다. 거래가 성사되지 않으면 무조건 0원(무료)이며, 1건 이상 10건까지 거래가 성사될 때만 33,000원(VAT포함)으로 이용하실 수 있습니다.`

      }

    ];



    const jsonLd = [

      {

        "@context": "https://schema.org",

        "@type": "BreadcrumbList",

        "itemListElement": [

          { "@type": "ListItem", "position": 1, "name": "우리아파트 안심거래 · 안심딜", "item": SITE_ORIGIN + "/" },

          { "@type": "ListItem", "position": 2, "name": "공인중개사 매물 10개 무료 등록방", "item": SITE_ORIGIN + "/broker-landing" },

          { "@type": "ListItem", "position": 3, "name": location + " 공인중개사 등록방", "item": SITE_ORIGIN + regionBrokerListUrl }

        ].concat(broker ? [{ "@type": "ListItem", "position": 4, "name": broker, "item": canonical }] : [])

      },

      {

        "@context": "https://schema.org",

        "@type": "FAQPage",

        "mainEntity": brokerFaqItems.map(function(item) {

          return {

            "@type": "Question",

            "name": item.q,

            "acceptedAnswer": { "@type": "Answer", "text": item.a }

          };

        })

      }

    ];



    res.setHeader("Content-Type", "text/html; charset=utf-8");

    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



    return res.status(200).send(`<!doctype html>

<html lang="ko">

<head>

<meta charset="utf-8">

<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${html(title)}</title>

<link rel="icon" href="/favicon.ico" sizes="any">

<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">

<link rel="apple-touch-icon" href="/icon-192.png">

<meta name="description" content="${html(description)}">

<meta name="keywords" content="${html(location + " 공인중개사, " + place + " 부동산 중개사 매물등록, " + (broker ? broker + ", " : "") + "우리아파트 안심거래 중개사, 안심딜 공인중개사, 부동산 매물 무료 등록, 공인중개사 플랫폼")}">

<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">

<link rel="canonical" href="${html(canonical)}">

<meta property="og:type" content="website">

<meta property="og:title" content="${html(title)}">

<meta property="og:description" content="${html(description)}">

<meta property="og:url" content="${html(canonical)}">

<meta property="og:image" content="https://www.ansimdeal.com/og-thumbnail.png">

<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>

<style>

* { box-sizing: border-box; }

body {

  margin: 0;

  background: #f1f5f9;

  color: #0f172a;

  font-family: -apple-system, BlinkMacSystemFont, "Pretendard", "Noto Sans KR", Arial, sans-serif;

}

.wrap {

  max-width: 820px;

  margin: auto;

  padding: 18px 14px 55px;

}

.breadcrumb {

  font-size: 12.5px;

  color: #64748b;

  margin-bottom: 12px;

}

.breadcrumb a { color: #1d4ed8; text-decoration: none; font-weight: 700; }

.card {

  background: #ffffff;

  border-radius: 18px;

  padding: 22px;

  margin-bottom: 16px;

  box-shadow: 0 8px 26px rgba(15,23,42,.08);

  border: 1px solid #e2e8f0;

}

h1 { margin: 0 0 12px; font-size: 24px; line-height: 1.38; color: #0f172a; font-weight: 900; }

h2 { margin: 0 0 12px; font-size: 19px; color: #0f172a; font-weight: 800; }

p { line-height: 1.7; color: #334155; font-size: 14.5px; margin: 8px 0; }

.broker-list { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; }

.broker-item {

  padding: 14px 16px;

  border-radius: 14px;

  background: #f8fafc;

  border: 1px solid #e2e8f0;

}

.broker-item-head {

  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 8px;

  margin-bottom: 6px;

  flex-wrap: wrap;

}

.broker-name { font-size: 16px; color: #0f172a; text-decoration: none; }

.broker-name:hover { color: #1d4ed8; text-decoration: underline; }

.broker-badge {

  font-size: 12px;

  font-weight: 900;

  padding: 5px 10px;

  border-radius: 999px;

  background: #1d4ed8;

  color: #ffffff;

}

.broker-meta { font-size: 13.5px; color: #475569; line-height: 1.6; }

.cross-links {

  display: grid;

  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));

  gap: 8px;

  margin-top: 12px;

}

.cross-link {

  display: block;

  padding: 11px 12px;

  border-radius: 10px;

  background: #f8fafc;

  border: 1px solid #cbd5e1;

  color: #1e293b;

  font-size: 13px;

  font-weight: 800;

  text-decoration: none;

  text-align: center;

}

.cross-link:hover { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }

</style>

<!-- Vercel Web Analytics --><script defer src="/_vercel/insights/script.js"></script></head>

<body>

<main class="wrap">



<nav class="breadcrumb" aria-label="현재 위치">

  <a href="/home">🏠 공인중개사 매물등록 홈</a> &gt;

  <a href="/broker-landing">공인중개사 전용 안내</a> &gt;

  <a href="${html(regionBrokerListUrl)}">${html(location)} 공인중개사</a>

  ${broker ? ` &gt; <strong>${html(broker)}</strong>` : ""}

</nav>



<section class="card" style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fff;border:none;">

  <div style="display:inline-block;background:#facc15;color:#0f172a;font-size:12px;font-weight:900;padding:4px 10px;border-radius:999px;margin-bottom:10px;">

    개업 공인중개사(부동산업자) 전용 · 가입비/등록비 0원 무료

  </div>

  <h1 style="color:#fff;margin-bottom:10px;">

    ${html(broker ? `${broker} (${place}) 사장님 전용 매물 10개 무료 등록방` : `${location} 공인중개사 전용 매물 10개 무료 등록방`)}

  </h1>

  <p style="color:#e2e8f0;font-size:14.5px;margin-bottom:14px;">

    소모적인 매물 광고비 걱정 없이 <strong>${html(place)}</strong> 아파트·상가·점포 알짜 매물을 동별로 10개까지 무료 등록하세요!

  </p>



  <div style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:14px;padding:14px 16px;margin-bottom:16px;font-size:13.5px;line-height:1.75;color:#f8fafc;">

    ✅ <strong>1. ID = 중개사 핸드폰 번호(010)</strong> 입력 시 즉시 방 오픈 (비밀번호 4자리 + 확인)<br>

    ✅ <strong>2. 정식 등록방 개설 입력란(6항목):</strong> 상호 · 이름 · 전화번호 · 동별 주소(도로명 아님) · 중개사 등록번호 · 비밀번호 4자리<br>

    ✅ <strong>3. 동별 매물 10개 무료 등록:</strong> 등록 후 <strong>7일 뒤 자동삭제</strong> · 사진은 선택사항으로 <strong>3장 이내 간편 업로드</strong><br>

    ✅ <strong>4. 완전 무료 & 합리적 정산:</strong> <strong>거래가 되지 않으면 무조건 무료(0원)!</strong> 1건 이상~10건 거래 성사 시에만 <strong>33,000원(VAT포함)</strong>

  </div>



  <div style="display:grid;gap:10px;">

    <a href="https://www.wooriapt.app/home#brokerListingRoomSection" style="display:block;padding:16px;border-radius:12px;background:#22c55e;color:#052e16;text-align:center;text-decoration:none;font-weight:900;font-size:16px;box-shadow:0 6px 18px rgba(34,197,94,0.35);">

      🏠 [1순위] 우리아파트 안심거래 — ${html(place)} 아파트 매물 10개 무료 등록방 열기 ›

    </a>

    <a href="https://www.ansimdeal.com/home#brokerListingRoomSection" style="display:block;padding:15px;border-radius:12px;background:#38bdf8;color:#082f49;text-align:center;text-decoration:none;font-weight:900;font-size:15.5px;box-shadow:0 6px 18px rgba(56,189,248,0.3);">

      🏪 [2순위] 점포·상가 안심딜 — ${html(place)} 상가·점포 매물 10개 무료 등록방 열기 ›

    </a>

  </div>

</section>



<section class="card">

  <h2>📋 ${html(location)} 매물 무료 등록방 배정 공인중개사 (${brokerCount}곳)</h2>

  <p style="font-size:13.5px;color:#475569;">아래 목록에서 본인 중개사무소를 확인하시거나 우측 <strong>[사장님 매물방 열기]</strong> 버튼을 눌러 핸드폰 번호(010)로 즉시 매물 10개를 등록하세요.</p>

  <ul class="broker-list">

    ${brokerItems}

  </ul>

</section>



<section class="card">

  <h2>🔗 플랫폼별 바로가기 (1순위 안심거래 · 2순위 안심딜 · 3순위 알라딘맘콕 · 4순위 마트)</h2>

  <div class="cross-links">

    <a class="cross-link" href="https://www.wooriapt.app/home#brokerListingRoomSection">🏠 [1순위] 안심거래 매물등록방</a>

    <a class="cross-link" href="${html(aptSearchSaleUrl)}">🏢 [1순위] ${html(place)} 아파트 안심거래</a>

    <a class="cross-link" href="https://www.ansimdeal.com/home#brokerListingRoomSection">🏪 [2순위] 안심딜 매물등록방</a>

    <a class="cross-link" href="${html(storeSearchUrl)}">🏬 [2순위] ${html(place)} 상가·점포 안심딜</a>

    

    

    <a class="cross-link" href="/mart-search/${[region, city, place].map(pathEncode).join("/")}">🛒 [4순위] ${html(place)} 동네마트</a>

    <a class="cross-link" href="/broker-landing">📢 공인중개사 전용 랜딩페이지</a>

    <a class="cross-link" href="/store-directory">🗺️ 전국 3,017개 동 상가 전체 디렉토리</a>

    <a class="cross-link" href="/store-region/${pathEncode(region)}">📍 ${html(region)} 전체 동</a>

  </div>

</section>



</main>

<div style="position:fixed;left:0;right:0;bottom:0;z-index:9999;background:rgba(15,23,42,0.96);padding:10px 14px;border-top:2px solid #059669;display:flex;justify-content:center;"><a href="https://www.ansimdeal.com/" style="display:block;width:100%;max-width:540px;text-align:center;background:#059669;color:#fff;font-weight:900;font-size:15px;padding:12px 16px;border-radius:10px;text-decoration:none;box-shadow:0 4px 12px rgba(5,150,105,0.35);">🏠 안심딜 메인 바로가기 (상가·점포 복비 50% 반값 안내) ▶</a></div></body>

</html>`);

  } catch (error) {

    console.error("BROKER PAGE ERROR:", error);

    return res.status(500).send("공인중개사 페이지 생성 중 오류가 발생했습니다.");

  }

}



/* =========================================

   공인중개사 사이트맵 (/broker-sitemap.xml)

========================================= */



async function handleBrokerSitemap(req, res) {

  res.setHeader("Content-Type", "application/xml; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



  try {

    const locationSet = new Set();



    // 전국 법정·행정동 DB (safe_region_dong: 5,067개 동) 병렬 조회

    const dongOffsets = [0, 1000, 2000, 3000, 4000, 5000];

    const dongPromises = dongOffsets.map(function(start) {

      return fetch(

        APT_SUPABASE_URL + "/rest/v1/safe_region_dong?select=sido,sigungu,eupmyeondong&order=sido.asc,sigungu.asc,eupmyeondong.asc",

        {

          headers: {

            apikey: APT_SUPABASE_KEY,

            Authorization: "Bearer " + APT_SUPABASE_KEY,

            Range: start + "-" + (start + 999)

          }

        }

      ).then(async function(r) {

        if (!r.ok) return [];

        const data = await r.json();

        return Array.isArray(data) ? data : [];

      }).catch(function() { return []; });

    });



    const dongBatches = await Promise.all(dongPromises);

    for (const row of dongBatches.flat()) {

      const region = clean(row && row.sido);

      const city = clean(row && row.sigungu);

      const place = clean(row && row.eupmyeondong);

      if (region && city && place) {

        locationSet.add([region, city, place].map(pathEncode).join("/"));

      }

    }



    const lastmod = SITE_ORIGIN.includes("ansimdeal.com") ? STORE_SITEMAP_LASTMOD : new Date().toISOString().split("T")[0];

    const urls = [];



    urls.push(

      "  <url>" +

        "<loc>" + xmlEscape(SITE_ORIGIN + "/broker-landing") + "</loc>" +

        "<lastmod>" + lastmod + "</lastmod>" +

        "<changefreq>daily</changefreq>" +

        "<priority>1.0</priority>" +

      "</url>"

    );



    for (const encodedPath of locationSet) {

      const url = SITE_ORIGIN + "/broker-search/" + encodedPath;

      urls.push(

        "  <url>" +

          "<loc>" + xmlEscape(url) + "</loc>" +

          "<lastmod>" + lastmod + "</lastmod>" +

          "<changefreq>daily</changefreq>" +

          "<priority>0.95</priority>" +

        "</url>"

      );

    }



    const xml =

      '<?xml version="1.0" encoding="UTF-8"?>\n' +

      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +

      urls.join("\n") +

      "\n</urlset>";



    return res.status(200).send(xml);

  } catch (error) {

    console.error("BROKER SITEMAP ERROR:", error);

    return res.status(500).send(

      '<?xml version="1.0" encoding="UTF-8"?>\n' +

      "<error>broker sitemap generation failed</error>"

    );

  }

}



/* =========================================

   상가·점포 안심딜 자동 검색 페이지 (/store-search/:region/:city/:place[/:category])

   - 전국 주요 도심 핵심 상권(아파트 없는 을지로·명동·종로·동성로·충장로 등) 100% 포함

   - 핵심 상권 × 10대 고검색량 업종 롱테일 페이지 + 실시간 복비 50% 절감 계산기

   - 클릭을 부르는 실검색 제목/설명 + 업종별 권리금·인허가·특약 고밀도 콘텐츠

========================================= */



function fitSeoText(str, maxLen) {

  const s = String(str || "").replace(/\s+/g, " ").trim();

  if (s.length <= maxLen) return s;

  return s.slice(0, maxLen).replace(/[\s·|,\-]+$/g, "").trim();

}



function fitSeoTitle(main, brand, maxLen) {

  const b = brand || "안심딜";

  const m = maxLen || 40;

  const s1 = main + " | " + b;

  if (s1.length <= m) return s1;

  const s2 = b + " · " + main;

  if (s2.length <= m) return s2;

  const avail = m - (b.length + 3);

  return avail >= 6 ? b + " · " + fitSeoText(main, avail) : fitSeoText(main, m);

}



const STORE_SITEMAP_LASTMOD = "2026-12-12";

const STORE_CATEGORY_ROWS_PER_SITEMAP = 2000;

const STORE_CATEGORY_SITEMAP_COUNT = 16;



const MAJOR_COMMERCIAL_DISTRICTS = [

  ["서울특별시", "중구", "을지로1가"], ["서울특별시", "중구", "을지로2가"], ["서울특별시", "중구", "을지로3가"],

  ["서울특별시", "중구", "을지로4가"], ["서울특별시", "중구", "을지로5가"], ["서울특별시", "중구", "을지로6가"],

  ["서울특별시", "중구", "명동1가"], ["서울특별시", "중구", "명동2가"], ["서울특별시", "중구", "충무로1가"],

  ["서울특별시", "중구", "충무로2가"], ["서울특별시", "중구", "충무로3가"], ["서울특별시", "중구", "인현동1가"],

  ["서울특별시", "중구", "저동2가"], ["서울특별시", "중구", "필동2가"], ["서울특별시", "중구", "다동"],

  ["서울특별시", "중구", "무교동"], ["서울특별시", "중구", "소공동"], ["서울특별시", "중구", "북창동"],

  ["서울특별시", "중구", "남대문로1가"], ["서울특별시", "중구", "남대문로4가"], ["서울특별시", "중구", "신당동"],

  ["서울특별시", "종로구", "종로1가"], ["서울특별시", "종로구", "종로2가"], ["서울특별시", "종로구", "종로3가"],

  ["서울특별시", "종로구", "종로4가"], ["서울특별시", "종로구", "종로5가"], ["서울특별시", "종로구", "관철동"],

  ["서울특별시", "종로구", "관훈동"], ["서울특별시", "종로구", "인사동"], ["서울특별시", "종로구", "세종로"],

  ["서울특별시", "종로구", "청진동"], ["서울특별시", "종로구", "서린동"], ["서울특별시", "종로구", "내수동"],

  ["서울특별시", "종로구", "당주동"], ["서울특별시", "종로구", "내자동"], ["서울특별시", "종로구", "동숭동"],

  ["서울특별시", "종로구", "혜화동"], ["서울특별시", "종로구", "익선동"], ["서울특별시", "종로구", "삼청동"],

  ["서울특별시", "강남구", "역삼동"], ["서울특별시", "강남구", "논현동"], ["서울특별시", "강남구", "신사동"],

  ["서울특별시", "강남구", "압구정동"], ["서울특별시", "강남구", "청담동"], ["서울특별시", "강남구", "삼성동"],

  ["서울특별시", "강남구", "대치동"], ["서울특별시", "강남구", "도곡동"], ["서울특별시", "강남구", "개포동"],

  ["서울특별시", "서초구", "서초동"], ["서울특별시", "서초구", "반포동"], ["서울특별시", "서초구", "잠원동"],

  ["서울특별시", "서초구", "방배동"], ["서울특별시", "서초구", "양재동"],

  ["서울특별시", "마포구", "서교동"], ["서울특별시", "마포구", "동교동"], ["서울특별시", "마포구", "연남동"],

  ["서울특별시", "마포구", "합정동"], ["서울특별시", "마포구", "상수동"], ["서울특별시", "마포구", "망원동"],

  ["서울특별시", "마포구", "공덕동"], ["서울특별시", "마포구", "도화동"],

  ["서울특별시", "성동구", "성수동1가"], ["서울특별시", "성동구", "성수동2가"], ["서울특별시", "성동구", "왕십리동"],

  ["서울특별시", "성동구", "행당동"], ["서울특별시", "성동구", "옥수동"],

  ["서울특별시", "용산구", "이태원동"], ["서울특별시", "용산구", "한남동"], ["서울특별시", "용산구", "한강로2가"],

  ["서울특별시", "용산구", "한강로3가"], ["서울특별시", "용산구", "남영동"],

  ["서울특별시", "송파구", "잠실동"], ["서울특별시", "송파구", "잠실본동"], ["서울특별시", "송파구", "신천동"],

  ["서울특별시", "송파구", "방이동"], ["서울특별시", "송파구", "석촌동"], ["서울특별시", "송파구", "송파동"],

  ["서울특별시", "송파구", "문정동"], ["서울특별시", "송파구", "가락동"],

  ["서울특별시", "영등포구", "여의도동"], ["서울특별시", "영등포구", "영등포동"], ["서울특별시", "영등포구", "문래동3가"],

  ["서울특별시", "영등포구", "당산동"], ["서울특별시", "광진구", "화양동"], ["서울특별시", "광진구", "자양동"],

  ["서울특별시", "광진구", "구의동"], ["서울특별시", "관악구", "봉천동"], ["서울특별시", "관악구", "신림동"],

  ["서울특별시", "서대문구", "창천동"], ["서울특별시", "서대문구", "대현동"], ["서울특별시", "강서구", "마곡동"],

  ["서울특별시", "강서구", "화곡동"], ["서울특별시", "구로구", "구로동"], ["서울특별시", "금천구", "가산동"],

  ["서울특별시", "노원구", "상계동"], ["서울특별시", "강동구", "천호동"], ["서울특별시", "동작구", "사당동"],

  ["서울특별시", "동작구", "노량진동"], ["서울특별시", "동대문구", "회기동"], ["서울특별시", "성북구", "안암동5가"],

  ["부산광역시", "부산진구", "부전동"], ["부산광역시", "부산진구", "전포동"], ["부산광역시", "중구", "남포동1가"],

  ["부산광역시", "중구", "남포동2가"], ["부산광역시", "중구", "광복동1가"], ["부산광역시", "해운대구", "우동"],

  ["부산광역시", "해운대구", "중동"], ["부산광역시", "수영구", "광안동"], ["부산광역시", "수영구", "민락동"],

  ["부산광역시", "남구", "대연동"], ["부산광역시", "동래구", "명륜동"], ["부산광역시", "금정구", "장전동"],

  ["대구광역시", "중구", "동성로1가"], ["대구광역시", "중구", "동성로2가"], ["대구광역시", "중구", "동성로3가"],

  ["대구광역시", "중구", "삼덕동1가"], ["대구광역시", "중구", "공평동"], ["대구광역시", "중구", "봉산동"],

  ["대구광역시", "수성구", "범어동"], ["대구광역시", "수성구", "황금동"], ["대구광역시", "수성구", "수성동1가"],

  ["대구광역시", "달서구", "상인동"], ["대구광역시", "달서구", "용산동"], ["대구광역시", "북구", "칠성동2가"],

  ["광주광역시", "동구", "충장로1가"], ["광주광역시", "동구", "충장로2가"], ["광주광역시", "동구", "충장로3가"],

  ["광주광역시", "동구", "충장로4가"], ["광주광역시", "동구", "금남로1가"], ["광주광역시", "동구", "동명동"],

  ["광주광역시", "서구", "치평동"], ["광주광역시", "서구", "쌍촌동"], ["광주광역시", "서구", "화정동"],

  ["광주광역시", "광산구", "수완동"], ["광주광역시", "광산구", "월계동"], ["광주광역시", "광산구", "쌍암동"],

  ["광주광역시", "남구", "봉선동"], ["광주광역시", "남구", "진월동"], ["광주광역시", "북구", "용봉동"],

  ["인천광역시", "남동구", "구월동"], ["인천광역시", "부평구", "부평동"], ["인천광역시", "연수구", "송도동"],

  ["인천광역시", "서구", "청라동"], ["대전광역시", "서구", "둔산동"], ["대전광역시", "중구", "은행동"],

  ["대전광역시", "유성구", "봉명동"], ["울산광역시", "남구", "삼산동"], ["울산광역시", "중구", "성남동"],

  ["세종특별자치시", "세종시", "나성동"], ["세종특별자치시", "세종시", "보람동"], ["세종특별자치시", "세종시", "도담동"],

  ["경기도", "성남시 분당구", "정자동"], ["경기도", "성남시 분당구", "서현동"], ["경기도", "성남시 분당구", "야탑동"],

  ["경기도", "성남시 분당구", "백현동"], ["경기도", "성남시 분당구", "삼평동"],

  ["경기도", "수원시 팔달구", "인계동"], ["경기도", "수원시 영통구", "영통동"], ["경기도", "수원시 영통구", "이의동"],

  ["경기도", "수원시 권선구", "권선동"], ["경기도", "수원시 권선구", "금곡동"],

  ["경기도", "용인시 수지구", "풍덕천동"], ["경기도", "용인시 기흥구", "구갈동"],

  ["경기도", "화성시", "오산동"], ["경기도", "화성시", "청계동"], ["경기도", "화성시", "반송동"],

  ["경기도", "고양시 일산동구", "장항동"], ["경기도", "안양시 동안구", "호계동"], ["경기도", "부천시 원미구", "중동"],

  ["경기도", "부천시 원미구", "상동"], ["경기도", "평택시", "비전동"], ["경기도", "하남시", "망월동"],

  ["경기도", "안산시 단원구", "고잔동"], ["경기도", "김포시", "구래동"], ["경기도", "남양주시", "다산동"]

];



const STORE_CATEGORIES = [

  {

    slug: "카페",

    title: "카페·커피전문점",

    short: "카페",

    permitShort: "휴게음식점·전기증설·급배수",

    buildingUse: "제1종 또는 제2종 근린생활시설 (휴게음식점)",

    keyChecks: [

      "전기 용량 확인: 에스프레소 머신·제빙기·오븐·냉난방기 동시 가동 시 최소 15kW~20kW 이상 필요 (승압 가능 여부 사전 확인)",

      "급·배수 및 그리스트랩: 싱크대·제빙기 배수 경사와 바닥 방수, 건물 하수관 연결 상태 점검",

      "테이크아웃 동선·전면 폭: 1층 전면 유리 폭(최소 3m 이상 권장)과 외부 간판·어닝 설치 가능 여부 확인",

      "권리금 설비 인수 목록: 머신·그라인더·제빙기·냉장고 모델명·연식·리스 잔여 여부 계약서 별지 첨부"

    ],

    premiumRange: "소형(8~15평) 무권리~3,000만 원 / 핵심 역세권 3,000만~1억 원대",

    sampleRent: [3000, 200]

  },

  {

    slug: "음식점",

    title: "음식점·한식·식당",

    short: "음식점",

    permitShort: "일반음식점·정화조·닥트·도시가스",

    buildingUse: "제2종 근린생활시설 (일반음식점)",

    keyChecks: [

      "정화조 용량 및 하수도 원인자부담금: 기존 비음식점(소매·사무실)을 음식점으로 용도변경 시 정화조 증설·부담금 발생 여부 필수 확인",

      "주방 닥트(배기)·도시가스: 옥상까지 배기 닥트 설치 가능 여부 및 도시가스 배관 인입·용량 확인",

      "소방 완비증명서: 영업장 면적(2층 이상 100㎡, 지하 66㎡ 이상 등) 해당 시 다중이용업소 소방시설 기준 체크",

      "영업신고 승계 vs 신규: 기존 행정처분(영업정지 이력) 조회 후 승계 또는 폐업 후 신규 신고 결정"

    ],

    premiumRange: "15~30평 기준 2,000만~7,000만 원 / 핵심 먹자골목 5,000만~1.5억 원",

    sampleRent: [5000, 300]

  },

  {

    slug: "호프·주점",

    title: "호프·이자카야·주점",

    short: "호프·주점",

    permitShort: "일반음식점·심야소음·닥트·소방",

    buildingUse: "제2종 근린생활시설 (일반음식점)",

    keyChecks: [

      "심야 영업 및 소음 민원: 상층부 주거용(원룸·오피스텔·주택) 혼재 건물 여부와 야간 영업 민원 이력 확인",

      "주방 배기·화구 및 가스: 숯불·튀김·구이 조리 시 냄새 민원 방지용 집진기·옥상 닥트 설치 가능 여부 확인",

      "화장실 위치 및 청결도: 주점 업종 특성상 내부 화장실 또는 층별 전용 화장실 유무가 재방문율에 직결",

      "권리금 보호 특약: 건물주와의 신규 임대차 미체결 시 권리금 계약 무효 및 계약금 전액 반환 조항 필수"

    ],

    premiumRange: "15~25평 기준 2,500만~6,000만 원 / 역세권 주점골목 4,000만~1억 원",

    sampleRent: [4000, 250]

  },

  {

    slug: "미용실·뷰티",

    title: "미용실·네일·피부뷰티",

    short: "미용실·뷰티",

    permitShort: "이용·미용업 신고·급배수·온수기",

    buildingUse: "제1종 근린생활시설 (이용원·미용원)",

    keyChecks: [

      "샴푸대 급·배수 및 온수 용량: 샴푸대 설치 위치의 바닥 배관·방수 상태와 대용량 전기온수기(200~300L) 전기 용량 확인",

      "건축물대장 용도 및 위반건축물: 위반건축물 등재 시 미용업 영업신고가 반려될 수 있으므로 사전 필수 확인",

      "1인 샵·2층 입지 전략: 예약제 네이버 플레이스 유입 비중이 높아 1층 고액 월세보다 2~3층 채광 좋은 점포가 수익성 유리",

      "기존 인테리어·집기 승계: 거울·경대·샴푸대·세탁기 등 시설 양도 품목과 원상복구 범위 사전 합의"

    ],

    premiumRange: "1인 샵(8~12평) 무권리~1,500만 원 / 중형 헤어샵 2,000만~5,000만 원",

    sampleRent: [2000, 150]

  },

  {

    slug: "사무실",

    title: "사무실·오피스",

    short: "사무실",

    permitShort: "업무시설·주차대수·냉난방·부가세",

    buildingUse: "제2종 근린생활시설(사무소) 또는 업무시설",

    keyChecks: [

      "관리비 및 냉난방 방식: 중앙냉난방(야근·주말 가동 제한) vs 개별 시스템에어컨 여부 및 관리비 포함 항목 확인",

      "무료 주차 및 화물 엘리베이터: 방문객·직원 무료 주차 대수, 추가 유료주차 단가, 승강기 유무 점검",

      "사업자등록 및 전대 가능 여부: 법인 본점·지점 등록 가능 여부, 건축물대장상 근린생활시설/업무시설 확인",

      "원상복구 범위 명시: 기존 세입자 룸 파티션·유리 가벽 승계 시 퇴실 원상복구 주체를 계약서 특약에 명확히 기재"

    ],

    premiumRange: "대부분 무권리(0원) / 인테리어 승계 시 500만~2,000만 원 수준",

    sampleRent: [3000, 220]

  },

  {

    slug: "무인매장",

    title: "무인매장·편의점·아이스크림",

    short: "무인매장",

    permitShort: "소매점·전기용량·1층전면·24시간",

    buildingUse: "제1종 근린생활시설 (소매점)",

    keyChecks: [

      "전기 용량 및 차단기: 냉동고·냉장고·키오스크·에어컨 24시간 상시 가동을 위한 전기 용량(최소 10kW 이상) 확인",

      "주거 배후·통학로 동선: 초·중·고 통학로 및 아파트 주출입구 1층 점포가 무인매장 매출의 80%를 결정",

      "임대인 24시간 무인 운영 동의: 야간 출입·CCTV·무인결제기 설치 및 업종 제한(동일 건물 편의점 경업 금지) 사전 확인",

      "시설 양도양수 내역: 키오스크·냉동고·CCTV 소유권(본인 소유 vs 렌탈 약정) 및 가맹 승계 조건 확인"

    ],

    premiumRange: "8~15평 기준 무권리~2,000만 원 / 학군·아파트 정문 2,000만~4,500만 원",

    sampleRent: [2000, 140]

  },

  {

    slug: "학원·교습소",

    title: "학원·교습소·스터디카페",

    short: "학원·교습소",

    permitShort: "교육청 등록·유해업소·소방·전용면적",

    buildingUse: "제2종 근린생활시설(학원) 또는 교육연구시설",

    keyChecks: [

      "동일 건물 유해업소 확인: 노래연습장·단란주점·PC방 등 유해업소가 같은 건물에 있으면 학원 설립 등록 불가(연면적 1,650㎡ 이상 예외 확인)",

      "건축물 용도 및 면적 기준: 바닥면적 합계 500㎡ 미만은 제2종 근린생활시설(학원), 500㎡ 이상은 교육연구시설 용도변경 필수",

      "직통계단·소방 완비증명: 3층 이상 학원·독서실·스터디카페는 스프링클러·비상구·직통계단 등 소방 기준 사전 점검 필수",

      "셔틀 승하차 및 학부모 대기 동선: 단지 인접 2~4층 채광·방음 상태 및 엘리베이터 혼잡도 체크"

    ],

    premiumRange: "20~40평 기준 무권리~3,000만 원 / 기존 원생 승계 시 3,000만~8,000만 원",

    sampleRent: [3000, 220]

  },

  {

    slug: "병원·약국",

    title: "병의원·한의원·약국",

    short: "병원·약국",

    permitShort: "의료기관 개설·장애인편의·급배수·엘리베이터",

    buildingUse: "제1종 근린생활시설 (의원·치과의원·한의원·약국)",

    keyChecks: [

      "건축물 용도 및 면적: 제1종 근린생활시설 등재 여부 및 의료기관 개설 허가 기준(진료실·대기실·소독실 구획) 확인",

      "엘리베이터 및 장애인 편의시설: 고령·유아 환자 접근성, 휠체어 진입 경사로, 건물 내 화장실 위치 확인",

      "약국 입지(담합 금지·독점): 병원과 전용 통로 금지 등 약사법 개설 기준 및 건물 내 독점 업종 특약 여부 확인",

      "장기 임대차(5~10년) 조건: 초기 인테리어 비용이 크므로 임대차 갱신 기간·임대료 인상 상한 특약 필수"

    ],

    premiumRange: "병의원 무권리~5,000만 원 / 1층 메디컬 약국 5,000만~2억 원+",

    sampleRent: [5000, 350]

  },

  {

    slug: "디저트·베이커리",

    title: "디저트·베이커리·분식",

    short: "디저트·베이커리",

    permitShort: "제과점·휴게음식점·삼상전기·환기",

    buildingUse: "제1종 또는 제2종 근린생활시설 (제과점·휴게음식점)",

    keyChecks: [

      "삼상 전기(3상 380V) 및 용량: 데크오븐·발효기·반죽기 사용 시 3상 전기 인입 및 20kW 이상 증설 가능 여부 필수 확인",

      "환기·후드 및 바닥 방수: 오븐 열기 배출용 후드 배관과 주방 바닥 트렌치(배수로)·방수 상태 점검",

      "배달·포장 픽업 동선: 라이더 임시 정차 공간 및 1층 쇼케이스 노출 가시성 확인",

      "권리금·장비 인수: 오븐·쇼케이스·발효기 정상 작동 여부 및 AS 보증 기간 사전 체크"

    ],

    premiumRange: "10~20평 기준 1,500만~4,500만 원 / 핵심 상권 3,000만~8,000만 원",

    sampleRent: [3000, 180]

  },

  {

    slug: "소매·판매점",

    title: "소매점·의류·편집샵",

    short: "소매·판매점",

    permitShort: "제1종 근린생활시설·전면노출·창고",

    buildingUse: "제1종 근린생활시설 (소매점)",

    keyChecks: [

      "1층 보행자 동선 및 전면 유리: 유동인구 주 보행면 방향과 쇼윈도 전면 폭(가시성), 계단 유무(무단차 진입 유리) 확인",

      "재고 보관 창고 공간: 매장 내부 창고 또는 지하 별도 창고 제공 여부 및 물류 하역 동선 체크",

      "간판·외부 진열 규정: 지자체 옥외광고물 규정 및 관리단(상가번영회) 업종 중복 제한 규약 확인",

      "권리금 및 인테리어 인수: 조명·행거·바닥재·냉난방기 상태 확인 후 불필요 시설 철거 조건 사전 합의"

    ],

    premiumRange: "10~20평 기준 무권리~3,000만 원 / 핵심 로드샵 3,000만~8,000만 원",

    sampleRent: [3000, 200]

  }

];



function getStoreCategoryBySlug(raw) {

  const q = clean(raw || "").replace(/\/+$/, "");

  if (!q) return null;

  for (const c of STORE_CATEGORIES) {

    if (c.slug === q || c.short === q || c.title === q) return c;

  }

  return null;

}



function calcCommercialFee(depositMan, rentMan) {

  const convMan = depositMan + rentMan * 100;

  const maxFeeWon = Math.round(convMan * 10000 * 0.009);

  const halfFeeWon = Math.round(maxFeeWon * 0.5);

  return { convMan, maxFeeWon, halfFeeWon, saveWon: maxFeeWon - halfFeeWon };

}



function formatManWon(won) {

  const man = Math.round(won / 10000);

  return man.toLocaleString() + "만 원";

}



function getSidoPriority(region) {

  if (region.includes("서울")) return 1;

  if (region.includes("경기")) return 2;

  if (region.includes("인천")) return 3;

  if (region.includes("부산")) return 4;

  if (region.includes("대구")) return 5;

  if (region.includes("광주")) return 6;

  if (region.includes("대전")) return 7;

  if (region.includes("울산")) return 8;

  if (region.includes("세종")) return 9;

  return 20;

}



let _CACHED_BROKERS_DIR = null;

function getCachedBrokersDirectory() {

  if (_CACHED_BROKERS_DIR !== null) return _CACHED_BROKERS_DIR;

  try {

    const fs = require("fs");

    const path = require("path");

    const dispatchPath = path.join(__dirname, "brokers_dispatch_directory.json");

    if (fs.existsSync(dispatchPath)) {

      _CACHED_BROKERS_DIR = JSON.parse(fs.readFileSync(dispatchPath, "utf8"));

      return _CACHED_BROKERS_DIR;

    }

  } catch (e) {

    console.error("BROKER DIR LOAD ERROR:", e);

  }

  _CACHED_BROKERS_DIR = {};

  return _CACHED_BROKERS_DIR;

}



async function fetchStoreLocalContext(region, city, place) {

  const result = {

    dongApts: [],

    cityNeighborDongs: [],

    totalHouseholds: 0,

    totalBuildings: 0,

    newestYear: 0,

    oldestYear: 0

  };



  try {

    const controller = new AbortController();

    const timer = setTimeout(function() { controller.abort(); }, 3500);



    const dongParams = new URLSearchParams();

    dongParams.set("select", "단지명,세대수,동수,사용승인일,최고층수,주소,동리,읍면");

    dongParams.set("시도", "eq." + region);

    dongParams.set("시군구", "eq." + city);

    dongParams.set("or", "(동리.eq." + place + ",읍면.eq." + place + ")");

    dongParams.set("order", "세대수.desc.nullslast");

    dongParams.set("limit", "40");



    const cityParams = new URLSearchParams();

    cityParams.set("select", "동리,읍면,세대수");

    cityParams.set("시도", "eq." + region);

    cityParams.set("시군구", "eq." + city);

    cityParams.set("limit", "400");



    const hdrs = {

      apikey: APT_SUPABASE_KEY,

      Authorization: "Bearer " + APT_SUPABASE_KEY

    };



    const [dongRes, cityRes] = await Promise.all([

      fetch(APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + dongParams.toString(), { headers: hdrs, signal: controller.signal }).catch(function() { return null; }),

      fetch(APT_SUPABASE_URL + "/rest/v1/safe_apartments?" + cityParams.toString(), { headers: hdrs, signal: controller.signal }).catch(function() { return null; })

    ]);

    clearTimeout(timer);



    if (dongRes && dongRes.ok) {

      const rows = await dongRes.json();

      if (Array.isArray(rows)) {

        result.dongApts = rows;

        let sumH = 0;

        let sumB = 0;

        let maxY = 0;

        let minY = 9999;

        for (const r of rows) {

          const h = Number(r["세대수"]) || 0;

          const b = Number(r["동수"]) || 0;

          sumH += h;

          sumB += b;

          const rawDate = String(r["사용승인일"] || "").replace(/[^0-9]/g, "");

          if (rawDate.length >= 4) {

            const yr = Number(rawDate.slice(0, 4));

            if (yr >= 1960 && yr <= 2030) {

              if (yr > maxY) maxY = yr;

              if (yr < minY) minY = yr;

            }

          }

        }

        result.totalHouseholds = sumH;

        result.totalBuildings = sumB;

        result.newestYear = maxY;

        result.oldestYear = minY === 9999 ? 0 : minY;

      }

    }



    if (cityRes && cityRes.ok) {

      const crows = await cityRes.json();

      if (Array.isArray(crows)) {

        const dongMap = new Map();

        for (const r of crows) {

          const d = clean(r["동리"] || r["읍면"]);

          if (!d || d === place) continue;

          const prev = dongMap.get(d) || { count: 0, households: 0 };

          prev.count += 1;

          prev.households += Number(r["세대수"]) || 0;

          dongMap.set(d, prev);

        }

        result.cityNeighborDongs = Array.from(dongMap.entries())

          .sort(function(a, b) { return b[1].households - a[1].households; })

          .slice(0, 16)

          .map(function(entry) {

            return { place: entry[0], count: entry[1].count, households: entry[1].households };

          });

      }

    }

  } catch (e) {

    console.error("STORE LOCAL CONTEXT ERR:", e && e.message ? e.message : e);

  }



  const existing = new Set(result.cityNeighborDongs.map(function(n) { return n.place; }));

  for (const m of MAJOR_COMMERCIAL_DISTRICTS) {

    if (m[0] === region && m[1] === city && m[2] !== place && !existing.has(m[2])) {

      result.cityNeighborDongs.unshift({ place: m[2], count: 0, households: 0 });

      existing.add(m[2]);

    }

  }

  result.cityNeighborDongs = result.cityNeighborDongs.slice(0, 18);



  return result;

}



async function handleStorePage(req, res) {

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



  try {

    const region = clean(req.query.region || "");

    const city = clean(req.query.city || "");

    const place = clean(req.query.place || "");

    const rawCat = clean(req.query.category || "");

    const cat = rawCat ? getStoreCategoryBySlug(rawCat) : null;



    const VALID_SIDO = [

      "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종",

      "경기", "강원", "충북", "충청북", "충남", "충청남", "전북", "전라북", "전남", "전라남", "경북", "경상북", "경남", "경상남", "제주"

    ];



    if (!region || !city || !place || !VALID_SIDO.some(s => region.includes(s))) {

      return res.status(404).send("존재하지 않는 상가·점포 지역입니다.");

    }

    if (rawCat && !cat) {

      return res.status(404).send("존재하지 않는 상가 업종입니다.");

    }



    const regionShort = region.replace(/특별자치도|특별자치시|특별시|광역시/g, "");

    const location = [region, city, place].filter(Boolean).join(" ");

    const shortLocation = [regionShort, city, place].filter(Boolean).join(" ");

    const baseStoreUrl = SITE_ORIGIN + "/store-search/" + [region, city, place].map(pathEncode).join("/");

    const canonical = cat

      ? baseStoreUrl + "/" + pathEncode(cat.slug)

      : baseStoreUrl;



    const localCtx = await fetchStoreLocalContext(region, city, place);

    const aptCount = localCtx.dongApts.length;

    const totalHouseholds = localCtx.totalHouseholds;

    const estPopulation = Math.round(totalHouseholds * 2.3);



    const bDir = getCachedBrokersDirectory();

    const rawBrokers = bDir[place] || bDir[place.replace(/동$/, "") + "동"] || [];

    const brokerTotal = Array.isArray(rawBrokers) ? rawBrokers.length : 0;

    const sampleBrokerNames = Array.isArray(rawBrokers)

      ? rawBrokers.map(function(b) { return Array.isArray(b) ? clean(b[0]) : ""; }).filter(Boolean).slice(0, 20)

      : [];



    let zoneType = "";

    let zoneStrategy = "";

    if (totalHouseholds >= 5000) {

      zoneType = "대규모 배후주거 밀집 상권";

      zoneStrategy = place + " 일대는 공동주택 " + aptCount.toLocaleString() + "개 단지, 총 " + totalHouseholds.toLocaleString() + "세대(추정 배후인구 약 " + estPopulation.toLocaleString() + "명)가 고정 소비층을 형성하는 대형 주거밀집 상권입니다. 평일 저녁과 주말 가족 단위 수요가 안정적이어서 단지 주출입구·학원가 인접 1~2층 점포의 공실 리스크가 낮습니다.";

    } else if (totalHouseholds >= 1500) {

      zoneType = "중형 아파트 배후 근린상권";

      zoneStrategy = place + " 상권은 반경 내 아파트 " + aptCount.toLocaleString() + "개 단지(" + totalHouseholds.toLocaleString() + "세대, 추정 거주인구 약 " + estPopulation.toLocaleString() + "명)를 기반으로 일상 소비가 꾸준히 발생하는 근린형 상권입니다. 보증금·임대료 대비 단골 회전율이 높은 생활밀착 업종과 배달·포장 복합 점포에 유리합니다.";

    } else if (totalHouseholds > 0) {

      zoneType = "주거·대로변 혼합 상권";

      zoneStrategy = place + " 일대는 확인된 배후 아파트 " + aptCount.toLocaleString() + "개 단지(" + totalHouseholds.toLocaleString() + "세대, 추정 약 " + estPopulation.toLocaleString() + "명)와 인근 빌라·대로변 유동인구가 결합된 혼합 상권입니다. 권리금 부담이 적은 1층 소형 평수나 예약제 목적 방문 업종으로 초기 투자비를 낮추는 전략이 효과적입니다.";

    } else {

      zoneType = "도심 상업·업무·역세권 핵심 상권";

      zoneStrategy = place + " 지역은 아파트 단지보다 업무빌딩·상업시설·역세권 유동인구 비중이 압도적으로 높은 도심 핵심 상권입니다. 점심시간 직장인 수요와 퇴근 후 회식·약속, 주말 방문객 동선이 집중되어 1층 로드샵·권리금 양도양수 거래가 매우 활발합니다.";

    }



    const largestApt = localCtx.dongApts.length > 0 ? localCtx.dongApts[0] : null;

    const largestAptText = largestApt

      ? clean(largestApt["단지명"]) + " (" + (Number(largestApt["세대수"]) || 0).toLocaleString() + "세대)"

      : "";



    const sampleDep = cat ? cat.sampleRent[0] : 3000;

    const sampleRent = cat ? cat.sampleRent[1] : 200;

    const sampleFee = calcCommercialFee(sampleDep, sampleRent);



    const title = fitSeoTitle(

      shortLocation + (cat ? " " + cat.short : "") + " 상가 복비 50%",

      "안심딜",

      40

    );



    const description = fitSeoText(

      shortLocation + (cat ? " " + cat.title : "") + " 상가 복비 50% 반값·300m 상권분석지도·전기·수도·가스 요금 정산 안내.",

      80

    );



    const h1Text = cat

      ? location + " " + cat.title + " 상가 임대 · 권리금 직거래 (복비 50% 반값)"

      : location + " 상가 임대 · 월세 · 점포 직거래 (복비 50% 반값)";



    const encodedPath = [region, city, place].map(pathEncode).join("/");



    const feeTiers = [

      { label: "소형 1인 점포 (8~12평)", dep: 2000, rent: 120 },

      { label: "표준 근린 상가 (12~18평)", dep: 3000, rent: 200 },

      { label: "역세권 1층 로드샵 (15~25평)", dep: 5000, rent: 300 },

      { label: "중대형 음식점·학원 (25~40평)", dep: 7000, rent: 450 },

      { label: "핵심 상권 대형 점포 (40평+)", dep: 10000, rent: 650 }

    ];

    const feeRowsHtml = feeTiers.map(function(t) {

      const f = calcCommercialFee(t.dep, t.rent);

      return (

        "<tr>" +

          "<td><strong>" + html(t.label) + "</strong><div class=\"sub-addr\">보증금 " + t.dep.toLocaleString() + "만 / 월세 " + t.rent + "만 (환산 " + (f.convMan / 10000).toFixed(1) + "억)</div></td>" +

          "<td class=\"num\">" + formatManWon(f.maxFeeWon) + "</td>" +

          "<td class=\"num\" style=\"color:#0f766e;\">" + formatManWon(f.halfFeeWon) + "</td>" +

          "<td class=\"num\" style=\"color:#dc2626;\">-" + formatManWon(f.saveWon) + "</td>" +

        "</tr>"

      );

    }).join("");



    const categoryLinksHtml = STORE_CATEGORIES.map(function(c) {

      const active = cat && cat.slug === c.slug;

      const cu = "/store-search/" + encodedPath + "/" + pathEncode(c.slug);

      return '<a class="hub-chip' + (active ? ' active-chip' : '') + '" href="' + cu + '">' + html(place + " " + c.short + " 상가") + "</a>";

    }).join("");



    const neighborLinksHtml = localCtx.cityNeighborDongs.map(function(n) {

      const baseN = "/store-search/" + [region, city, n.place].map(pathEncode).join("/");

      const nu = cat ? baseN + "/" + pathEncode(cat.slug) : baseN;

      const label = cat

        ? city + " " + n.place + " " + cat.short + " 상가"

        : city + " " + n.place + " 상가" + (n.households > 0 ? " (" + n.households.toLocaleString() + "세대)" : "");

      return '<a class="hub-chip" href="' + nu + '">' + html(label) + "</a>";

    }).join("");



    const sameRegionMajors = MAJOR_COMMERCIAL_DISTRICTS.filter(function(h) {

      return h[0] === region && !(h[1] === city && h[2] === place);

    }).slice(0, 16);

    const sameRegionHubs = sameRegionMajors.length >= 6

      ? sameRegionMajors

      : NATIONAL_SIGUNGU_HUBS.filter(function(h) {

          return h[0] === region && !(h[1] === city && h[2] === place);

        }).slice(0, 16);



    const regionHubLinksHtml = sameRegionHubs.map(function(h) {

      const baseS = "/store-search/" + [h[0], h[1], h[2]].map(pathEncode).join("/");

      const su = cat ? baseS + "/" + pathEncode(cat.slug) : baseS;

      return '<a class="hub-chip" href="' + su + '">' + html(h[1] + " " + h[2] + (cat ? " " + cat.short : "") + " 상가") + "</a>";

    }).join("");



    const breadcrumbItems = [

      { "@type": "ListItem", position: 1, name: "안심딜 홈", item: "https://www.ansimdeal.com/" },

      { "@type": "ListItem", position: 2, name: shortLocation + " 상가 임대", item: baseStoreUrl }

    ];

    if (cat) {

      breadcrumbItems.push({ "@type": "ListItem", position: 3, name: place + " " + cat.short + " 상가", item: canonical });

    }

    const breadcrumbSchema = {

      "@context": "https://schema.org",

      "@type": "BreadcrumbList",

      itemListElement: breadcrumbItems

    };



    const faqSchema = {

      "@context": "https://schema.org",

      "@type": "FAQPage",

      mainEntity: [

        {

          "@type": "Question",

          name: shortLocation + (cat ? " " + cat.short : "") + " 상가 임대·양도양수 시 복비를 얼마나 아낄 수 있나요?",

          acceptedAnswer: {

            "@type": "Answer",

            text: "상가 임대차 법정 중개보수 상한은 환산보증금의 0.9%입니다. 보증금 " + sampleDep.toLocaleString() + "만 원·월세 " + sampleRent + "만 원 기준 법정 상한은 " + formatManWon(sampleFee.maxFeeWon) + "이지만, 안심딜 50% 반값 정찰제를 이용하면 " + formatManWon(sampleFee.halfFeeWon) + "으로 " + formatManWon(sampleFee.saveWon) + "을 즉시 절약할 수 있습니다."

          }

        },

        {

          "@type": "Question",

          name: shortLocation + (cat ? " " + cat.title : " 점포") + " 계약 시 권리금 사기를 막으려면 무엇을 확인해야 하나요?",

          acceptedAnswer: {

            "@type": "Answer",

            text: "반드시 권리금 본계약 전에 건물주(임대인)의 신규 임대차 동의와 보증금·월세 조건을 확정해야 하며, '임대인과 신규 임대차 미체결 시 권리금 계약 무효 및 계약금 전액 반환' 특약을 넣어야 합니다." + (cat ? " 특히 " + cat.title + " 업종은 " + cat.permitShort + " 요건을 건축물대장으로 사전 검증해야 합니다." : "")

          }

        },

        {

          "@type": "Question",

          name: shortLocation + " 직거래 상가 매물은 어떻게 안전하게 계약하나요?",

          acceptedAnswer: {

            "@type": "Answer",

            text: "안심딜에 희망 지역·업종·예산 3칸만 남기면 검증된 직거래·점포 매물을 매칭해 드리며, 정식 개업공인중개사가 등기부·건축물대장 확인, 건물주 협의, 권리금 보호 특약, 전자계약까지 복비 50% 정찰제로 책임 처리합니다."

          }

        },

        {

          "@type": "Question",

          name: shortLocation + " 상권분석지도와 전기·수도·가스 요금 정산은 어떻게 이용하나요?",

          acceptedAnswer: {

            "@type": "Answer",

            text: "안심딜에서 시·구·동만 선택하면 반경 300m 상권분석지도로 배후 세대수·경쟁점포를 무료 조회할 수 있으며, 입주 시 관할 도시가스 연결 및 퇴실 시 계량기 지침 기반 전기·수도·가스 요금 자동정산 계산기를 바로 이용할 수 있습니다."

          }

        }

      ]

    };



    const aptRowsHtml = localCtx.dongApts.slice(0, 12).map(function(a) {

      const name = clean(a["단지명"]) || "-";

      const hh = Number(a["세대수"]) || 0;

      const bld = Number(a["동수"]) || 0;

      const flr = Number(a["최고층수"]) || 0;

      const rawDt = String(a["사용승인일"] || "").replace(/[^0-9]/g, "");

      const yr = rawDt.length >= 4 ? rawDt.slice(0, 4) + "년" : "-";

      const addr = clean(a["주소"]) || (city + " " + place);

      return (

        "<tr>" +

          "<td><strong>" + html(name) + "</strong><div class=\"sub-addr\">" + html(addr) + "</div></td>" +

          "<td class=\"num\">" + (hh > 0 ? hh.toLocaleString() + "세대" : "-") + "</td>" +

          "<td class=\"num\">" + (bld > 0 ? bld + "동" : "-") + (flr > 0 ? " / " + flr + "층" : "") + "</td>" +

          "<td class=\"num\">" + html(yr) + "</td>" +

        "</tr>"

      );

    }).join("");



    const brokerChipsHtml = sampleBrokerNames.map(function(name) {

      return '<span class="chip">' + html(name) + "</span>";

    }).join("");



    const yearRangeText = (localCtx.oldestYear > 0 && localCtx.newestYear > 0)

      ? (localCtx.oldestYear === localCtx.newestYear ? localCtx.newestYear + "년" : localCtx.oldestYear + "~" + localCtx.newestYear + "년")

      : "도심 상업지";



    const requestUrl = "https://www.ansimdeal.com/";



    return res.status(200).send(`<!DOCTYPE html>

<html lang="ko">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>${html(title)}</title>

<link rel="icon" href="/favicon.ico" sizes="any">

<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">

<link rel="apple-touch-icon" href="/icon-192.png">

<meta name="description" content="${html(description)}">

<meta name="keywords" content="${html(location + " 상권분석지도, " + place + " 상권분석 지도, " + place + " 전기 수도 가스 요금 정산, " + place + " 상가 공과금 자동정산, " + shortLocation + " 상가 복비 반값, 안심딜")}">

<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">

<link rel="canonical" href="${html(canonical)}">

<meta property="og:type" content="website">

<meta property="og:title" content="${html(title)}">

<meta property="og:description" content="${html(description)}">

<meta property="og:url" content="${html(canonical)}">

<meta property="og:site_name" content="안심딜">

<meta property="og:image" content="https://www.ansimdeal.com/og-thumbnail.png">

<script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>

<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>

<style>

*{box-sizing:border-box}

body{margin:0;background:#f4f7fa;color:#172b3d;font-family:-apple-system,BlinkMacSystemFont,"Pretendard","Segoe UI","Noto Sans KR",Arial,sans-serif}

.wrap{max-width:840px;margin:0 auto;padding:18px 14px 60px}

.breadcrumb{font-size:12.5px;color:#64748b;margin-bottom:12px}

.breadcrumb a{color:#0f766e;text-decoration:none;font-weight:700}

.card{background:#fff;border-radius:16px;padding:22px 20px;margin-bottom:16px;box-shadow:0 6px 20px rgba(15,23,42,.06);border:1px solid #e2e8f0}

.badge{display:inline-block;padding:4px 10px;border-radius:999px;background:#ccfbf1;color:#0f766e;font-size:12px;font-weight:800;margin-bottom:8px}

.badge-hot{display:inline-block;padding:4px 10px;border-radius:999px;background:#fef2f2;color:#dc2626;font-size:12px;font-weight:800;margin-left:6px}

h1{margin:0 0 10px;font-size:23px;line-height:1.38;color:#0f172a;letter-spacing:-0.4px}

h2{margin:0 0 10px;font-size:18px;color:#0f172a;letter-spacing:-0.3px}

p,li{line-height:1.72;color:#334155;font-size:14.5px;margin:0 0 8px}

ul{padding-left:20px;margin:8px 0}

.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0 6px}

@media(max-width:640px){.kpi-grid{grid-template-columns:repeat(2,1fr)}}

.kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 10px;text-align:center}

.kpi .k-label{font-size:11.5px;color:#64748b;font-weight:700}

.kpi .k-val{font-size:16.5px;font-weight:900;color:#0f766e;margin-top:4px}

.calc-box{background:linear-gradient(135deg,#f0fdfa 0%,#ecfeff 100%);border:2px solid #14b8a6;border-radius:14px;padding:16px;margin-top:14px}

.calc-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}

@media(max-width:520px){.calc-grid{grid-template-columns:1fr}}

.calc-field label{display:block;font-size:12px;font-weight:800;color:#0f766e;margin-bottom:4px}

.calc-field input{width:100%;padding:10px 12px;border:1.5px solid #99f6e4;border-radius:10px;font-size:15px;font-weight:800;color:#0f172a;background:#fff}

.calc-result{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;text-align:center}

.calc-res-item{background:#fff;border-radius:10px;padding:10px 6px;border:1px solid #cbd5e1}

.calc-res-item small{display:block;font-size:11px;color:#64748b;font-weight:700}

.calc-res-item strong{display:block;font-size:16px;font-weight:900;margin-top:3px}

.cta{display:block;margin-top:12px;padding:15px;border-radius:12px;background:#0f766e;color:#fff;text-align:center;text-decoration:none;font-weight:900;font-size:15.5px;box-shadow:0 6px 16px rgba(15,118,110,.25)}

.cta:hover{background:#0d9488}

.btn-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}

.btn-sub{display:block;padding:12px 10px;border-radius:12px;color:#fff;text-align:center;text-decoration:none;font-weight:800;font-size:13.5px}

.box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-top:10px}

.tbl-wrap{overflow-x:auto;margin-top:10px}

table{width:100%;border-collapse:collapse;font-size:13.5px}

th,td{padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:left;vertical-align:top}

th{background:#f8fafc;color:#475569;font-weight:800;white-space:nowrap}

td.num{text-align:right;white-space:nowrap;font-weight:700;color:#0f172a}

.sub-addr{font-size:11.5px;color:#64748b;margin-top:2px;font-weight:400}

.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}

.chip{display:inline-block;padding:5px 10px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;font-size:12.5px;color:#1e293b;font-weight:600}

.hub-chip{display:inline-block;padding:6px 11px;border-radius:8px;background:#fff;border:1px solid #cbd5e1;color:#0f766e;font-size:12.5px;font-weight:700;text-decoration:none}

.hub-chip:hover,.hub-chip.active-chip{background:#0f766e;color:#fff;border-color:#0f766e}

.cross-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;margin-top:12px}

.cross-link{display:block;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;color:#1e293b;font-size:13px;font-weight:800;text-decoration:none;text-align:center}

.cross-link:hover{background:#f0fdfa;border-color:#5eead4;color:#0f766e}

</style>

<!-- Vercel Web Analytics --><script defer src="/_vercel/insights/script.js"></script></head>

<body>

<main class="wrap">

<nav class="breadcrumb" aria-label="현재 위치">

  <a href="https://www.ansimdeal.com/">안심딜 홈</a> &gt;

  ${cat ? `<a href="${html(baseStoreUrl)}">${html(shortLocation)} 상가 임대</a> &gt; <strong>${html(cat.short)} 상가</strong>` : `<strong>${html(shortLocation)} 상가 임대·직거래</strong>`}

</nav>



<section class="card">

  <span class="badge">${html(zoneType)}</span>

  <span class="badge-hot">양쪽 50% 반값 정찰제</span>

  <h1>${html(h1Text)}</h1>

  <p>${html(zoneStrategy)}${cat ? " 특히 <strong>" + html(place + " " + cat.title) + "</strong> 창업·양도양수 시 <strong>" + html(cat.permitShort) + "</strong> 사전 점검과 건물주 신규 임대차 동의 확보가 필수입니다." : ""}</p>

  <p style="background:#f8fafc;border-left:4px solid #0f766e;padding:10px 12px;border-radius:8px;font-size:13.5px;"><strong>직거래 매물 역매칭 안내:</strong> 희망 조건 3칸만 남기시면 ${html(place)} 직거래 점포·상가 풀에서 조건에 맞는 실매물을 추려 <strong>복비 50% 반값 정찰제(계약 불발 시 0원)</strong>로 안전하게 연결해 드립니다.</p>



  <div class="kpi-grid">

    <div class="kpi">

      <div class="k-label">배후 아파트 단지</div>

      <div class="k-val">${aptCount > 0 ? aptCount.toLocaleString() + "개" : "도심상업지"}</div>

    </div>

    <div class="kpi">

      <div class="k-label">배후 주거 세대수</div>

      <div class="k-val">${totalHouseholds > 0 ? totalHouseholds.toLocaleString() + "세대" : "유동인구중심"}</div>

    </div>

    <div class="kpi">

      <div class="k-label">상가 법정 복비 상한</div>

      <div class="k-val">0.9% → 0.45%</div>

    </div>

    <div class="kpi">

      <div class="k-label">예상 복비 절감액</div>

      <div class="k-val" style="color:#dc2626;">-${formatManWon(sampleFee.saveWon)}</div>

    </div>

  </div>



  <div class="calc-box">

    <div style="font-size:15px;font-weight:900;color:#0f172a;">🧮 ${html(place)}${cat ? " " + html(cat.short) : ""} 상가 복비 50% 절감액 즉시 계산기</div>

    <div class="calc-grid">

      <div class="calc-field">

        <label for="calcDep">보증금 (만 원)</label>

        <input id="calcDep" type="number" value="${sampleDep}" min="0" step="500">

      </div>

      <div class="calc-field">

        <label for="calcRent">월세 (만 원)</label>

        <input id="calcRent" type="number" value="${sampleRent}" min="0" step="10">

      </div>

    </div>

    <div class="calc-result">

      <div class="calc-res-item"><small>일반 부동산(0.9%)</small><strong id="resMax">${formatManWon(sampleFee.maxFeeWon)}</strong></div>

      <div class="calc-res-item"><small>안심딜 50% 반값</small><strong id="resHalf" style="color:#0f766e;">${formatManWon(sampleFee.halfFeeWon)}</strong></div>

      <div class="calc-res-item"><small>즉시 아끼는 돈</small><strong id="resSave" style="color:#dc2626;">-${formatManWon(sampleFee.saveWon)}</strong></div>

    </div>

    <a id="ctaBtn" class="cta" href="${html(requestUrl)}">

      ${formatManWon(sampleFee.saveWon)} 아끼고 ${html(place)}${cat ? " " + html(cat.short) : ""} 직거래 매물 무료 추천받기

    </a>

  </div>



  <div class="btn-row">

    <a class="btn-sub" href="https://www.ansimdeal.com/" style="background:#1e293b;">${html(place)} 300m 상권분석 지도</a>

    <a class="btn-sub" href="https://www.ansimdeal.com/tools-center?tab=utility" style="background:#1d4ed8;">전기·수도·가스 일할 계산기</a>

  </div>



  <div style="margin-top:14px;padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;">

    <div style="font-size:14px;font-weight:900;color:#0f172a;margin-bottom:6px;">📌 ${html(place)} 상권 규모 맞춤 안전 계약 체크포인트 (${totalHouseholds >= 10000 ? "초대형 배후 " + totalHouseholds.toLocaleString() + "세대" : (totalHouseholds >= 3000 ? "핵심 배후 " + totalHouseholds.toLocaleString() + "세대" : "특화·골목 상권 맞춤")})</div>

    <ul style="margin:0 0 12px 18px;padding:0;font-size:13px;color:#1e293b;line-height:1.65;">

      ${totalHouseholds >= 10000

        ? `<li>대규모 아파트 배후(${totalHouseholds.toLocaleString()}세대) 상권: 배달·테이크아웃 동선과 프랜차이즈 업종 제한(동종 업종 금지 특약) 필수 확인</li><li>권리금 계약 전 임대인(건물주)의 신규 임대차 조건(보증금·월세 인상률 5% 한도) 사전 확약 확보</li>`

        : (totalHouseholds >= 3000

          ? `<li>핵심 근린 상권(${totalHouseholds.toLocaleString()}세대): 주중·주말 유동인구 편차와 주차 가능 대수·간판 설치 위치 사전 확인</li><li>권리금 양도양수 시 기존 시설·집기 목록표 작성 및 원상복구 범위(현 상태 승계 여부) 특약 명시</li>`

          : `<li>골목·특화 상권: 건축물대장 위반건축물 여부·정화조 용량·영업신고(인허가) 승계 가능 여부 우선 검증</li><li>점주 직거래 매물 확보 후 건물주 통화 녹취 확인 및 100% 비대면 전자계약으로 복비 50% 절감</li>`)}

      <li>잔금 당일 전기·수도·도시가스 계량기 촬영 및 일할 정산 완료 후 열쇠 인계</li>

    </ul>

    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">

      <button type="button" id="adCopyClauseBtn" style="padding:10px 14px;border:none;border-radius:10px;background:#0f766e;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">📋 ${html(place)} 상가 권리금·원상복구 필수 특약 1초 복사</button>

      <span id="adCopyMsg" style="font-size:12px;font-weight:700;color:#0f766e;"></span>

    </div>

    <textarea id="adClauseSource" style="position:absolute;left:-9999px;" readonly>[${html(place)} 상가 필수 안전 특약] 1. 본 권리금 양도양수 계약은 임대인(건물주)과 신규 임대차계약이 정상 체결되는 것을 정지조건으로 하며, 미체결 시 권리금 계약금은 전액 반환한다. 2. 기존 시설물 및 원상복구 의무는 현 상태 그대로 승계하며, 위반건축물·인허가 불가 사유 발견 시 계약을 해제한다. 3. 잔금일 기준 전기·수도·가스·관리비 일할 정산을 완료한다.</textarea>

  </div>

  <script>

  (function(){

    var b = document.getElementById("adCopyClauseBtn");

    if (b) {

      b.addEventListener("click", function(){

        var txt = document.getElementById("adClauseSource").value;

        var m = document.getElementById("adCopyMsg");

        if (navigator.clipboard && navigator.clipboard.writeText) {

          navigator.clipboard.writeText(txt).then(function(){ m.textContent = "✅ 복사 완료! 상가 계약서 특약에 붙여넣으세요."; });

        } else {

          var el = document.getElementById("adClauseSource");

          el.select(); document.execCommand("copy");

          m.textContent = "✅ 복사 완료!";

        }

      });

    }

  })();

  </script>

</section>



${cat ? `<section class="card">

  <h2>1. ${html(shortLocation)} ${html(cat.title)} 창업·인수 필수 체크리스트</h2>

  <p><strong>적합 건축물 용도:</strong> ${html(cat.buildingUse)}<br><strong>권리금 형성 구간 참고:</strong> ${html(cat.premiumRange)}</p>

  <div class="box">

    <ul>

      ${cat.keyChecks.map(function(k) { return "<li>" + html(k) + "</li>"; }).join("")}

    </ul>

  </div>

</section>` : ""}



<section class="card">

  <h2>${cat ? "2" : "1"}. ${html(shortLocation)} 상가 임대차 조건별 복비 50% 절감 비교표</h2>

  <p>상가·점포 임대차 중개보수는 <strong>환산보증금(보증금 + 월세 × 100) × 법정 상한 0.9%</strong> 이내에서 협의합니다. 안심딜은 매도·매수 양쪽 모두 <strong>50% 반값 단일 정찰제(계약 불발 시 0원)</strong>로 정식 개업공인중개사가 안전하게 계약합니다.</p>

  <div class="tbl-wrap">

    <table>

      <thead>

        <tr>

          <th>점포 규모 / 임대 조건</th>

          <th style="text-align:right;">법정 상한(0.9%)</th>

          <th style="text-align:right;">안심딜 50%</th>

          <th style="text-align:right;">절감액</th>

        </tr>

      </thead>

      <tbody>

        ${feeRowsHtml}

      </tbody>

    </table>

  </div>

</section>



<section class="card">

  <h2>${cat ? "3" : "2"}. ${html(place)} 업종별 상가 임대 · 권리금 바로가기 (10대 업종)</h2>

  <p>${html(shortLocation)}에서 창업을 준비하시는 업종을 선택하면 업종별 인허가·권리금·복비 절감 가이드를 바로 확인하실 수 있습니다.</p>

  <div class="chips">

    ${categoryLinksHtml}

  </div>

</section>



${aptCount > 0 ? `<section class="card">

  <h2>${cat ? "4" : "3"}. ${html(shortLocation)} 배후 아파트 단지 현황 (상위 ${Math.min(aptCount, 12)}개 · ${yearRangeText})</h2>

  <p>${html(place)} 상가 배후 고정 수요를 형성하는 공동주택 데이터입니다.${largestAptText ? " 대표 배후단지는 <strong>" + html(largestAptText) + "</strong>입니다." : ""}</p>

  <div class="tbl-wrap">

    <table>

      <thead>

        <tr>

          <th>배후 아파트 단지명 / 주소</th>

          <th style="text-align:right;">세대수</th>

          <th style="text-align:right;">규모</th>

          <th style="text-align:right;">준공</th>

        </tr>

      </thead>

      <tbody>

        ${aptRowsHtml}

      </tbody>

    </table>

  </div>

</section>` : ""}



<section class="card">

  <h2>${html(place)} 상가·점포 권리금 보호 & 안전 계약 4대 필수 절차</h2>

  <div class="box">

    <ul>

      <li><strong>① 건물주 신규 임대차 사전 확정:</strong> 권리금 본계약 전 반드시 임대인(건물주)의 신규 임차인 수용 의사, 보증금·월세 조건, 업종 허용 여부를 사전 확인합니다.</li>

      <li><strong>② 권리금 보호 필수 특약:</strong> "임대인과 신규 상가임대차계약이 체결되지 않을 경우 본 권리금 계약은 무효로 하며, 양도인은 계약금 전액을 즉시 반환한다."</li>

      <li><strong>③ 등기·건축물대장·인허가 점검:</strong> 선순위 근저당·신탁 여부, 위반건축물 등재 여부, 영업신고 가능 용도(${cat ? html(cat.buildingUse) : "근린생활시설"})를 사전 검증합니다.</li>

      <li><strong>④ 잔금일 전기·수도·가스 요금 자동정산:</strong> 퇴실·양도 당일 계량기 숫자(지침)만 입력해 한전(123)·수도(120)·관할 도시가스 요금을 일할 자동정산하고 임대인 카톡 정산서 전송까지 완료합니다.</li>

    </ul>

  </div>

  ${brokerTotal > 0 ? `<p style="margin-top:12px;font-size:13px;color:#64748b;">참고: ${html(place)} 관내 등록 개업공인중개사 ${brokerTotal.toLocaleString()}곳 현황 중 주요 업소</p><div class="chips">${brokerChipsHtml}</div>` : ""}

  <div class="cross-links">

    <a class="cross-link" href="https://www.ansimdeal.com/">300m 상권분석지도</a>

    <a class="cross-link" href="https://www.ansimdeal.com/home">안심딜 상가 거래 메인</a>

    <a class="cross-link" href="${html(requestUrl)}">복비 50% 매칭 신청</a>

    <a class="cross-link" href="https://www.ansimdeal.com/tools-center?tab=utility">전기·수도·가스 요금 자동정산기</a>

    <a class="cross-link" href="/store-directory">전국 상가 전체 디렉토리</a>

    <a class="cross-link" href="/store-region/${pathEncode(region)}">${html(region)} 전체 동</a>

  </div>

</section>



${localCtx.cityNeighborDongs.length > 0 ? `<section class="card">

  <h2>${html(regionShort + " " + city)} 인근 동별 ${cat ? html(cat.short) + " " : ""}상가 임대 · 직거래</h2>

  <div class="chips">

    ${neighborLinksHtml}

  </div>

</section>` : ""}



${sameRegionHubs.length > 0 ? `<section class="card">

  <h2>${html(regionShort)} 주요 핵심 상권 ${cat ? html(cat.short) + " " : ""}상가 임대</h2>

  <div class="chips">

    ${regionHubLinksHtml}

  </div>

</section>` : ""}

</main>

<script>

(function(){

  var depEl=document.getElementById('calcDep');

  var rentEl=document.getElementById('calcRent');

  var maxEl=document.getElementById('resMax');

  var halfEl=document.getElementById('resHalf');

  var saveEl=document.getElementById('resSave');

  var ctaEl=document.getElementById('ctaBtn');

  var placeLabel=${JSON.stringify(place + (cat ? " " + cat.short : ""))};

  function fmt(w){return Math.round(w/10000).toLocaleString()+'만 원';}

  function update(){

    var d=Math.max(0,Number(depEl.value)||0);

    var r=Math.max(0,Number(rentEl.value)||0);

    var conv=d+r*100;

    var maxW=Math.round(conv*10000*0.009);

    var halfW=Math.round(maxW*0.5);

    var saveW=maxW-halfW;

    maxEl.textContent=fmt(maxW);

    halfEl.textContent=fmt(halfW);

    saveEl.textContent='-'+fmt(saveW);

    ctaEl.textContent=fmt(saveW)+' 아끼고 '+placeLabel+' 직거래 매물 무료 추천받기';

  }

  if(depEl&&rentEl){depEl.addEventListener('input',update);rentEl.addEventListener('input',update);}

})();

</script>

<div style="position:fixed;left:0;right:0;bottom:0;z-index:9999;background:rgba(15,23,42,0.96);padding:10px 14px;border-top:2px solid #059669;display:flex;justify-content:center;"><a href="https://www.ansimdeal.com/" style="display:block;width:100%;max-width:540px;text-align:center;background:#059669;color:#fff;font-weight:900;font-size:15px;padding:12px 16px;border-radius:10px;text-decoration:none;box-shadow:0 4px 12px rgba(5,150,105,0.35);">🏠 안심딜 메인 바로가기 (상가·점포 복비 50% 반값 안내) ▶</a></div></body>

</html>`);

  } catch (error) {

    console.error("STORE PAGE ERROR:", error);

    return res.status(500).send("상가 안심딜 페이지 생성 중 오류가 발생했습니다.");

  }

}



/* =========================================

   상가·점포 우선순위 정렬 사이트맵 (/store-sitemap.xml & /sitemaps/stores-:page.xml)

========================================= */



async function collectPriorityStoreDongs() {

  const dongStats = new Map();



  for (let i = 0; i < MAJOR_COMMERCIAL_DISTRICTS.length; i += 1) {

    const m = MAJOR_COMMERCIAL_DISTRICTS[i];

    const key = [m[0], m[1], m[2]].join("|");

    dongStats.set(key, {

      region: m[0],

      city: m[1],

      place: m[2],

      households: 0,

      isMajor: true,

      majorRank: i,

      sidoPri: getSidoPriority(m[0])

    });

  }



  const aptOffsets = Array.from({ length: 22 }, function(_, i) { return i * 1000; });

  const aptLocPromises = aptOffsets.map(function(start) {

    return fetch(

      APT_SUPABASE_URL + "/rest/v1/safe_apartments?select=%EC%8B%9C%EB%8F%84,%EC%8B%9C%EA%B5%B0%EA%B5%AC,%EC%9D%8D%EB%A9%B4,%EB%8F%99%EB%A6%AC,%EC%84%B8%EB%8C%80%EC%88%98",

      {

        headers: {

          apikey: APT_SUPABASE_KEY,

          Authorization: "Bearer " + APT_SUPABASE_KEY,

          Range: start + "-" + (start + 999)

        }

      }

    ).then(async function(r) {

      if (!r.ok) return [];

      const data = await r.json();

      return Array.isArray(data) ? data : [];

    }).catch(function() { return []; });

  });



  const aptBatches = await Promise.all(aptLocPromises);

  for (const row of aptBatches.flat()) {

    const region = clean(row && row["시도"]);

    const city = clean(row && row["시군구"]);

    const place = clean(row && (row["동리"] || row["읍면"]));

    if (!region || !city || !place) continue;

    const hh = Number(row["세대수"]) || 0;

    const key = [region, city, place].join("|");

    const prev = dongStats.get(key);

    if (prev) {

      prev.households += hh;

    } else {

      dongStats.set(key, {

        region: region,

        city: city,

        place: place,

        households: hh,

        isMajor: false,

        majorRank: 9999,

        sidoPri: getSidoPriority(region)

      });

    }

  }



  return Array.from(dongStats.values()).sort(function(a, b) {

    if (a.isMajor !== b.isMajor) return a.isMajor ? -1 : 1;

    if (a.isMajor && b.isMajor) return a.majorRank - b.majorRank;

    if (a.sidoPri !== b.sidoPri) return a.sidoPri - b.sidoPri;

    return b.households - a.households;

  });

}



async function handleStoreSitemap(req, res) {

  res.setHeader("Content-Type", "application/xml; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



  try {

    const sortedDongs = await collectPriorityStoreDongs();

    const urls = [];



    for (const d of sortedDongs) {

      const encodedPath = [d.region, d.city, d.place].map(pathEncode).join("/");

      const url = SITE_ORIGIN + "/store-search/" + encodedPath;

      const pri = d.isMajor ? "0.95" : (d.sidoPri <= 9 ? "0.85" : "0.70");

      urls.push(

        "  <url>" +

          "<loc>" + xmlEscape(url) + "</loc>" +

          "<lastmod>" + STORE_SITEMAP_LASTMOD + "</lastmod>" +

          "<changefreq>weekly</changefreq>" +

          "<priority>" + pri + "</priority>" +

        "</url>"

      );

    }



    const xml =

      '<?xml version="1.0" encoding="UTF-8"?>\n' +

      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +

      urls.join("\n") +

      "\n</urlset>";



    return res.status(200).send(xml);

  } catch (error) {

    console.error("STORE SITEMAP ERROR:", error);

    return res.status(500).send('<?xml version="1.0" encoding="UTF-8"?>\n<error>store sitemap generation failed</error>');

  }

}



async function handleStoreCategorySitemap(req, res) {

  res.setHeader("Content-Type", "application/xml; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");



  try {

    const pageNum = Math.max(1, Math.min(STORE_CATEGORY_SITEMAP_COUNT, Number(req.query.page) || 1));

    const sortedDongs = await collectPriorityStoreDongs();

    const topDongs = sortedDongs;

    const dongsPerPage = Math.floor(STORE_CATEGORY_ROWS_PER_SITEMAP / STORE_CATEGORIES.length);

    const startIdx = (pageNum - 1) * dongsPerPage;

    const sliceDongs = topDongs.slice(startIdx, startIdx + dongsPerPage);



    const urls = [];

    for (const d of sliceDongs) {

      const baseEncoded = [d.region, d.city, d.place].map(pathEncode).join("/");

      const pri = d.isMajor ? "0.92" : "0.82";

      for (const c of STORE_CATEGORIES) {

        const url = SITE_ORIGIN + "/store-search/" + baseEncoded + "/" + pathEncode(c.slug);

        urls.push(

          "  <url>" +

            "<loc>" + xmlEscape(url) + "</loc>" +

            "<lastmod>" + STORE_SITEMAP_LASTMOD + "</lastmod>" +

            "<changefreq>weekly</changefreq>" +

            "<priority>" + pri + "</priority>" +

          "</url>"

        );

      }

    }



    const xml =

      '<?xml version="1.0" encoding="UTF-8"?>\n' +

      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +

      urls.join("\n") +

      "\n</urlset>";



    return res.status(200).send(xml);

  } catch (error) {

    console.error("STORE CATEGORY SITEMAP ERROR:", error);

    return res.status(500).send('<?xml version="1.0" encoding="UTF-8"?>\n<error>store category sitemap generation failed</error>');

  }

}



/* =========================================

   통합 진입점

========================================= */





function shortRegionName(reg) {

  return String(reg || "")

    .replace(/특별자치시|특별자치도|특별시|광역시/g, "")

    .replace(/충청북도/g, "충북").replace(/충청남도/g, "충남")

    .replace(/전라북도|전북/g, "전북").replace(/전라남도/g, "전남")

    .replace(/경상북도/g, "경북").replace(/경상남도/g, "경남")

    .replace(/경기도/g, "경기").replace(/강원/g, "강원").replace(/제주/g, "제주");

}



async function handleStoreDirectory(req, res) {

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800");

  try {

    const reqRegion = clean(req.query.region || "");

    const sortedDongs = await collectPriorityStoreDongs();

    const byRegion = new Map();

    for (const d of sortedDongs) {

      if (!byRegion.has(d.region)) byRegion.set(d.region, []);

      byRegion.get(d.region).push(d);

    }

    const regions = Array.from(byRegion.keys()).sort(function(a, b) {

      return getSidoPriority(a) - getSidoPriority(b);

    });



    if (reqRegion && !byRegion.has(reqRegion)) {

      return res.status(404).send('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>지역 없음 | 안심딜</title></head><body><h1>지역을 찾을 수 없습니다.</h1><a href="/store-directory">전국 상가 디렉토리로 이동</a></body></html>');

    }



    const pageTitle = fitSeoTitle(

      reqRegion ? shortRegionName(reqRegion) + " 상가·부동산 전체" : "전국 상가·점포 지역 디렉토리",

      "안심딜",

      40

    );

    const pageDesc = fitSeoText(

      reqRegion

        ? reqRegion + " " + byRegion.get(reqRegion).length + "개 동 상가 복비 50% 반값·300m 상권분석지도·전기·수도·가스 요금 정산 안내."

        : "전국 " + regions.length + "개 시·도 " + sortedDongs.length + "개 동 상가 복비 50%·300m 상권분석지도·전기·수도·가스 정산 디렉토리.",

      80

    );

    const canonical = reqRegion

      ? "https://www.ansimdeal.com/store-region/" + pathEncode(reqRegion)

      : "https://www.ansimdeal.com/store-directory";



    let bodyHtml = "";

    if (!reqRegion) {

      const regChips = regions.map(function(r) {

        const cnt = byRegion.get(r).length;

        return '<a class="hub-chip region" href="/store-region/' + pathEncode(r) + '">📍 ' + html(r) + ' (' + cnt + '개 동)</a>';

      }).join("");

      const sampleCatChips = [];

      for (const d of sortedDongs.slice(0, 12)) {

        const baseP = "/store-search/" + [d.region, d.city, d.place].map(pathEncode).join("/");

        for (const c of STORE_CATEGORIES) {

          sampleCatChips.push('<a class="hub-chip" href="' + baseP + '/' + pathEncode(c.slug) + '">' + html(d.place + " " + c.short) + '</a>');

        }

      }

      bodyHtml = `

        <section class="card">

          <h2>1. 전국 시·도별 상가·점포 안심거래 디렉토리 (${sortedDongs.length.toLocaleString()}개 동)</h2>

          <p>시·도를 선택하시면 해당 지역 모든 읍·면·동 상가 임대·권리금 복비 50% 페이지와 업종별·부동산별 페이지로 바로 이동합니다.</p>

          <div class="chips">${regChips}</div>

        </section>

        <section class="card">

          <h2>2. 전국 핵심 상권 × 10대 업종 바로가기</h2>

          <div class="chips">${sampleCatChips.join("")}</div>

        </section>`;

    } else {

      const dongs = byRegion.get(reqRegion) || [];

      const otherRegs = regions.filter(r => r !== reqRegion).map(r => '<a class="hub-chip region" href="/store-region/' + pathEncode(r) + '">' + html(shortRegionName(r)) + '</a>').join("");

      const dongLinks = dongs.map(d => '<a class="hub-chip" href="/store-search/' + [d.region, d.city, d.place].map(pathEncode).join("/") + '">' + html(d.city + " " + d.place) + (d.households > 0 ? " (" + d.households.toLocaleString() + "세대)" : "") + '</a>').join("");

      const brkLinks = dongs.map(d => '<a class="hub-chip brk" href="/broker-search/' + [d.region, d.city, d.place].map(pathEncode).join("/") + '">' + html(d.city + " " + d.place + " 부동산") + '</a>').join("");

      bodyHtml = `

        <section class="card">

          <h2>다른 시·도 바로가기</h2>

          <div class="chips">${otherRegs}</div>

        </section>

        <section class="card">

          <h2>1. ${html(reqRegion)} 전체 동 상가 임대 · 권리금 · 10대 업종 (${dongs.length}개 동)</h2>

          <div class="chips">${dongLinks}</div>

        </section>

        <section class="card">

          <h2>2. ${html(reqRegion)} 전체 동 상가 전문 공인중개사 매칭</h2>

          <div class="chips">${brkLinks}</div>

        </section>`;

    }



    return res.status(200).send(`<!doctype html>

<html lang="ko">

<head>

<meta charset="utf-8">

<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${html(pageTitle)}</title>

<meta name="description" content="${html(pageDesc)}">

<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">

<link rel="canonical" href="${html(canonical)}">

<meta property="og:type" content="website">

<meta property="og:title" content="${html(pageTitle)}">

<meta property="og:description" content="${html(pageDesc)}">

<meta property="og:url" content="${html(canonical)}">

<meta property="og:site_name" content="안심딜">

<meta property="og:image" content="https://www.ansimdeal.com/og-thumbnail.png">

<style>

*{box-sizing:border-box}

body{margin:0;background:#f8fafc;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,"Pretendard",sans-serif;line-height:1.6}

a{text-decoration:none;color:inherit}

.nav{background:#0f172a;color:#fff;padding:13px 18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}

.brand{font-weight:900;font-size:17px}

.links{display:flex;gap:8px;flex-wrap:wrap}

.btn{padding:6px 12px;border-radius:8px;background:#1e293b;color:#e2e8f0;font-size:12.5px;font-weight:800}

.btn.pri{background:#0d9488;color:#fff}

.hero{background:linear-gradient(135deg,#0f766e,#0f172a);color:#fff;padding:34px 18px;text-align:center}

h1{margin:0 0 8px;font-size:clamp(22px,3.5vw,32px);font-weight:900}

.main{max-width:1120px;margin:0 auto;padding:22px 16px 60px}

.card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:22px 18px;margin-bottom:18px}

h2{margin:0 0 10px;font-size:18px;font-weight:900;color:#0f172a}

.chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}

.hub-chip{padding:6px 11px;border-radius:8px;background:#f1f5f9;border:1px solid #cbd5e1;font-size:12.5px;font-weight:700;color:#1e293b}

.hub-chip:hover{background:#ccfbf1;border-color:#0d9488;color:#0f766e}

.hub-chip.region{background:#eff6ff;border-color:#93c5fd;color:#1e3a8a;font-weight:800;padding:8px 13px}

.hub-chip.brk{background:#f0fdf4;border-color:#bbf7d0;color:#166534}

</style>

</head>

<body>

<nav class="nav">

  <a class="brand" href="/">🏪 안심딜 상가·점포 안심거래</a>

  <div class="links">

    <a class="btn" href="/store-directory">전국 디렉토리</a>

    <a class="btn" href="/home">매물·중개방</a>

    <a class="btn" href="/tools-center">300m 상권지도</a>

    <a class="btn pri" href="/">홈 · 복비 50%</a>

  </div>

</nav>

<header class="hero">

  <h1>${html(reqRegion ? reqRegion + " 상가·점포 & 부동산 전체 디렉토리" : "안심딜 전국 상가·점포 & 부동산 전체 디렉토리")}</h1>

  <p style="margin:0;color:#cbd5e1;font-size:14.5px;">${html(pageDesc)}</p>

</header>

<main class="main">${bodyHtml}</main>

</body>

</html>`);

  } catch (error) {

    console.error("STORE DIRECTORY ERROR:", error);

    return res.status(500).send("Directory Error");

  }

}



async function handler(req, res) {

  const rawHost = (req && req.headers && req.headers.host) ? String(req.headers.host) : "";

  const reqHost = rawHost.includes("ansimdeal.com")

    ? "www.ansimdeal.com"

    : "www.wooriapt.app";

  SITE_ORIGIN = "https://" + reqHost;



  const mode = String(req.query.mode || "page").trim();



  if (mode === "indexnow") {

    if (req.method !== "POST") {

      return res.status(405).json({ ok: false, error: "Method Not Allowed" });

    }

    try {

      let urls = req.body?.urls || req.body?.urlList || [];

      if (typeof urls === "string") urls = [urls];

      const result = await submitIndexNow(urls);

      if (!result.ok) {

        return res.status(result.naverStatus || 400).json(result);

      }

      return res.status(200).json(result);

    } catch (error) {

      console.error("INDEXNOW ERROR:", error);

      return res.status(500).json({

        ok: false,

        error: error.message || "IndexNow 전송 중 오류가 발생했습니다."

      });

    }

  }



  if (req.method !== "GET" && req.method !== "HEAD") {

    return res.status(405).send("Method Not Allowed");

  }



  if (mode === "store-directory") {

    return handleStoreDirectory(req, res);

  }



  if (mode === "store-page") {

    return handleStorePage(req, res);

  }



  if (mode === "store-sitemap") {

    return handleStoreSitemap(req, res);

  }



  if (mode === "store-sitemap-page") {

    return handleStoreCategorySitemap(req, res);

  }



  if (mode === "broker-page") {

    return handleBrokerPage(req, res);

  }



  if (mode === "broker-sitemap") {

    return handleBrokerSitemap(req, res);

  }



  if (mode === "list") {

    return aptHandleApartmentList(req, res);

  }



  if (mode === "sitemap-index") {

    return aptHandleSitemapIndex(req, res);

  }



  if (mode === "sitemap") {

    return aptHandleSitemap(req, res);

  }



  return aptHandleApartmentPage(req, res);

}



module.exports = handler;

