"use client";

import { FormEvent, useMemo, useState } from "react";

type AnalyzeState = "idle" | "loading" | "success" | "error";

type SocialPost = {
  author: string;
  caption: string;
  date: string;
  imageUrl: string;
  platform: "Instagram" | "Facebook";
  sourceUrl: string;
  title: string;
};

type LocationResult = {
  address: string;
  displayName: string;
  lat: number;
  lon: number;
  matchLevel: "address" | "street";
  placeName: string;
};

type MicrolinkResponse = {
  status: "success" | "fail";
  data?: {
    author?: string | null;
    date?: string | null;
    description?: string | null;
    image?: { url?: string | null } | null;
    publisher?: string | null;
    title?: string | null;
    url?: string | null;
  };
  message?: string;
};

type PhotonResult = {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: {
      city?: string;
      country?: string;
      county?: string;
      district?: string;
      name?: string;
    };
  }>;
};

const MICROLINK_ENDPOINT = "https://api.microlink.io/";
const PHOTON_ENDPOINT = "https://photon.komoot.io/api/";

function getPlatform(value: string): SocialPost["platform"] | "" {
  if (value.includes("instagram.com")) return "Instagram";
  if (value.includes("facebook.com") || value.includes("fb.watch"))
    return "Facebook";
  return "";
}

function isSupportedUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    return [
      "instagram.com",
      "facebook.com",
      "m.facebook.com",
      "fb.watch",
    ].includes(host);
  } catch {
    return false;
  }
}

function cleanCaption(description = "") {
  let caption = description.trim();
  const instagramPrefix =
    /^[\d,.KMBkmb萬]+ likes?,\s*[\d,.KMBkmb萬]+ comments?\s*-\s*.+?\s+on\s+.+?:\s*[“"「]?([\s\S]*)$/i;
  const prefixMatch = caption.match(instagramPrefix);

  if (prefixMatch?.[1]) caption = prefixMatch[1];

  return caption
    .replace(/^[“”"「」]+/, "")
    .replace(/[”"」]\.?$/, "")
    .replace(/\u00a0/g, " ")
    .trim();
}

function extractPlaceName(caption: string) {
  const match = caption.match(
    /(?:店名|餐廳|地點|店家)\s*[:：]\s*([^\n\r#]+)/i,
  );
  return match?.[1]?.trim() ?? "";
}

function extractAddress(caption: string) {
  const labelled = caption.match(
    /(?:地址|地 址|店址|位置)\s*[:：]\s*([^\n\r#]+)/i,
  );
  if (labelled?.[1]) return labelled[1].trim().replace(/[。．,，]+$/, "");

  const taiwanAddress = caption.match(
    /((?:\d{3,5}\s*)?(?:臺灣|台灣)?(?:[\u4e00-\u9fff]{2,4}(?:縣|市))[\u4e00-\u9fff\d\-之弄巷段路街大道]+(?:\d+(?:之\d+)?號))/,
  );
  return taiwanAddress?.[1]?.trim() ?? "";
}

function getStreetFallback(address: string) {
  const streetAddress = address
    .replace(/^\d{3,5}\s*/, "")
    .replace(/\d+(?:之\d+)?號.*$/, "")
    .trim();

  const parts = streetAddress.match(
    /^([\u4e00-\u9fff]{2,4}(?:縣|市))([\u4e00-\u9fff]{2,4}(?:區|市|鄉|鎮))?(.*)$/,
  );

  if (!parts) return streetAddress;
  return [parts[3], parts[2], parts[1]].filter(Boolean).join(" ");
}

function delay(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function geocodeAddress(
  address: string,
  placeName: string,
): Promise<LocationResult | null> {
  const cacheKey = `mata-photon-v3:${address}`;
  const cached = window.localStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached) as LocationResult;

  const queries = [
    { query: address, matchLevel: "address" as const },
    {
      query: getStreetFallback(address),
      matchLevel: "street" as const,
    },
    { query: placeName, matchLevel: "street" as const },
  ].filter(
    (item, index, items) =>
      item.query && items.findIndex((candidate) => candidate.query === item.query) === index,
  );

  for (let index = 0; index < queries.length; index += 1) {
    if (index > 0) await delay(500);

    const requestUrl = new URL(PHOTON_ENDPOINT);
    requestUrl.searchParams.set("limit", "1");
    requestUrl.searchParams.set("lang", "default");
    requestUrl.searchParams.set("q", queries[index].query);

    const response = await fetch(requestUrl);
    if (!response.ok) continue;

    const payload = (await response.json()) as PhotonResult;
    const match = payload.features?.[0];
    const coordinates = match?.geometry?.coordinates;
    if (!coordinates) continue;

    const properties = match.properties ?? {};
    const displayName = [
      properties.name,
      properties.district,
      properties.city,
      properties.county,
      properties.country,
    ]
      .filter(Boolean)
      .join("、");

    const location: LocationResult = {
      address,
      displayName: displayName || queries[index].query,
      lat: coordinates[1],
      lon: coordinates[0],
      matchLevel: queries[index].matchLevel,
      placeName,
    };
    window.localStorage.setItem(cacheKey, JSON.stringify(location));
    return location;
  }

  return null;
}

function getMapEmbedUrl(location: LocationResult) {
  const longitudeDelta = 0.008;
  const latitudeDelta = 0.005;
  const bbox = [
    location.lon - longitudeDelta,
    location.lat - latitudeDelta,
    location.lon + longitudeDelta,
    location.lat + latitudeDelta,
  ].join(",");

  const params = new URLSearchParams({
    bbox,
    layer: "mapnik",
    marker: `${location.lat},${location.lon}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${params}`;
}

function getOpenStreetMapUrl(location: LocationResult) {
  return `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}#map=18/${location.lat}/${location.lon}`;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<AnalyzeState>("idle");
  const [post, setPost] = useState<SocialPost | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [locationState, setLocationState] = useState<
    "idle" | "loading" | "found" | "not-found"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const platform = useMemo(() => getPlatform(url), [url]);
  const detectedAddress = useMemo(() => extractAddress(caption), [caption]);
  const detectedPlaceName = useMemo(() => extractPlaceName(caption), [caption]);

  async function locateCaption(nextCaption: string) {
    const address = extractAddress(nextCaption);
    const placeName = extractPlaceName(nextCaption);
    setLocation(null);

    if (!address) {
      setLocationState("not-found");
      return;
    }

    setLocationState("loading");
    try {
      const nextLocation = await geocodeAddress(address, placeName);
      setLocation(nextLocation);
      setLocationState(nextLocation ? "found" : "not-found");
    } catch {
      setLocationState("not-found");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUrl = url.trim();

    if (!isSupportedUrl(normalizedUrl)) {
      setErrorMessage("請貼上有效的 Instagram 或 Facebook 公開貼文網址。");
      setState("error");
      return;
    }

    setState("loading");
    setPost(null);
    setCaption("");
    setLocation(null);
    setLocationState("idle");
    setErrorMessage("");

    try {
      const requestUrl = new URL(MICROLINK_ENDPOINT);
      requestUrl.searchParams.set("url", normalizedUrl);

      const response = await fetch(requestUrl);
      const payload = (await response.json()) as MicrolinkResponse;
      const data = payload.data;

      if (!response.ok || payload.status !== "success" || !data) {
        throw new Error(
          payload.message ??
            "無法擷取這篇公開貼文，可能是私人內容、已刪除，或今日免費額度已用完。",
        );
      }

      const nextCaption = cleanCaption(data.description ?? "");
      const nextPost: SocialPost = {
        author: data.author ?? "公開貼文作者",
        caption: nextCaption,
        date: data.date ?? "",
        imageUrl: data.image?.url ?? "",
        platform:
          getPlatform(data.url ?? normalizedUrl) || platform || "Instagram",
        sourceUrl: data.url ?? normalizedUrl,
        title: data.title ?? `${platform || "社群"} 公開貼文`,
      };

      setPost(nextPost);
      setCaption(nextCaption);
      setState("success");
      await locateCaption(nextCaption);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "讀取貼文時發生錯誤，請稍後再試。",
      );
      setState("error");
    }
  }

  async function handleCaptionAnalyze() {
    if (!post) return;
    setPost({ ...post, caption });
    await locateCaption(caption);
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="MATA 首頁">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>MATA</span>
        </a>
        <div className="prototype-pill">
          <span />
          Public Beta
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="./og.png"
            alt="MATA，把收藏的地方放進你的地圖裡；畫面包含城市地圖、定位標記與咖啡店照片。"
          />
        </div>

        <div className="hero-panel">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            SAVE A PLACE, NOT JUST A POST
          </div>
          <h1 id="hero-title" className="mobile-hero-title">
            把收藏的地方，
            <br />
            放進你的地圖裡。
          </h1>
          <p className="hero-copy">
            貼上 Facebook 或 Instagram 公開貼文網址，
            <br className="desktop-break" />
            擷取圖片與作者文案，找到地址後顯示在地圖上。
          </p>

          <form className="url-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="social-url">
              Facebook 或 Instagram 貼文網址
            </label>
            <span className="link-icon" aria-hidden="true">
              ↗
            </span>
            <input
              id="social-url"
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                if (state === "error") {
                  setState("idle");
                  setErrorMessage("");
                }
              }}
              placeholder="貼上 FB 或 IG 公開貼文網址"
              autoComplete="url"
              inputMode="url"
            />
            <button type="submit" disabled={state === "loading"}>
              {state === "loading" ? "擷取中" : "開始分析"}
              <span aria-hidden="true">
                {state === "loading" ? "···" : "→"}
              </span>
            </button>
          </form>

          <div className="support-row">
            <span>支援</span>
            <strong>Instagram Reels</strong>
            <i />
            <strong>Instagram Posts</strong>
            <i />
            <strong>Facebook Posts</strong>
          </div>

          {state === "error" && (
            <p className="form-error" role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      </section>

      {state === "idle" && (
        <section className="steps" aria-label="使用方式">
          <article>
            <span>01</span>
            <div>
              <h2>貼上網址</h2>
              <p>複製公開的 Instagram 或 Facebook 貼文連結。</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h2>擷取文案</h2>
              <p>以 MATA 自己的版面整理作者、圖片與完整介紹。</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h2>找到地址</h2>
              <p>偵測文案中的地址，再定位到免費地圖。</p>
            </div>
          </article>
        </section>
      )}

      {state === "loading" && (
        <section className="loading-card" aria-live="polite">
          <div className="loader" />
          <div>
            <strong>正在擷取這篇公開貼文</strong>
            <span>整理圖片、作者文案與地址線索⋯</span>
          </div>
        </section>
      )}

      {state === "success" && post && (
        <section className="results" aria-live="polite">
          <div className="result-heading">
            <div>
              <span className="section-index">01 — 貼文內容</span>
              <h2>已整理作者的介紹</h2>
            </div>
            <span className="demo-label">原生版面・非社群內嵌</span>
          </div>

          <article className="post-card">
            <div className={`post-image-wrap ${post.imageUrl ? "" : "no-image"}`}>
              {post.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={post.imageUrl} alt={post.title} />
              ) : (
                <div className="image-placeholder">
                  <span>MATA</span>
                  <p>這篇貼文沒有提供可讀取的預覽圖片</p>
                </div>
              )}
              <span className="platform-tag">{post.platform}</span>
            </div>

            <div className="post-content">
              <div className="post-meta">
                <span className="avatar">
                  {post.author.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{post.author}</strong>
                  <span>
                    {post.date
                      ? new Intl.DateTimeFormat("zh-TW", {
                          dateStyle: "medium",
                        }).format(new Date(post.date))
                      : "公開貼文"}
                  </span>
                </div>
                <a href={post.sourceUrl} target="_blank" rel="noreferrer">
                  查看原始貼文 ↗
                </a>
              </div>

              <div className="caption-block">
                <span className="caption-label">作者文案</span>
                <textarea
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  placeholder="這篇貼文未提供公開文案；可在此貼上作者文案後分析地址。"
                  aria-label="作者文案"
                />
              </div>

              <div className="signal-row">
                <span>偵測內容</span>
                {detectedPlaceName && <strong>店名：{detectedPlaceName}</strong>}
                {detectedAddress && <strong>地址：{detectedAddress}</strong>}
                {!detectedPlaceName && !detectedAddress && (
                  <em>尚未找到「店名」或「地址」欄位</em>
                )}
              </div>

              <button
                className="analyze-caption-button"
                type="button"
                onClick={handleCaptionAnalyze}
                disabled={locationState === "loading"}
              >
                {locationState === "loading" ? "正在定位地址…" : "重新分析文案"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>

          <div className="result-heading location-heading">
            <div>
              <span className="section-index">02 — 地址定位</span>
              <h2>
                {location
                  ? "已在地圖上找到位置"
                  : locationState === "loading"
                    ? "正在搜尋地址"
                    : "文案內尚未找到可定位地址"}
              </h2>
            </div>
            {location && (
              <div className="confidence">
                <span />
                {location.matchLevel === "address" ? "地址定位" : "街道附近"}
              </div>
            )}
          </div>

          {location ? (
            <article className="location-card">
              <div className="map-wrap">
                <iframe
                  title={`${location.address} 地圖`}
                  src={getMapEmbedUrl(location)}
                  loading="lazy"
                />
                <span className="map-provider">
                  © OpenStreetMap contributors
                </span>
              </div>

              <div className="place-info">
                <span className="place-kicker">DETECTED FROM CAPTION</span>
                <h3>{location.placeName || "貼文中的地點"}</h3>
                <p>{location.address}</p>
                <dl>
                  <div>
                    <dt>辨識來源</dt>
                    <dd>作者貼文文案</dd>
                  </div>
                  <div>
                    <dt>地圖結果</dt>
                    <dd>{location.displayName}</dd>
                  </div>
                  <div>
                    <dt>定位精度</dt>
                    <dd>
                      {location.matchLevel === "address"
                        ? "完整地址"
                        : "完整門牌無資料，顯示街道附近"}
                    </dd>
                  </div>
                </dl>
                <a
                  className="map-button"
                  href={getOpenStreetMapUrl(location)}
                  target="_blank"
                  rel="noreferrer"
                >
                  在 OpenStreetMap 開啟
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          ) : (
            <article className="location-empty">
              <span className="empty-pin" aria-hidden="true">
                <i />
              </span>
              <div>
                <span className="place-kicker">LOCATION NOT FOUND</span>
                <h3>
                  {detectedAddress
                    ? "已讀到地址，但免費地圖尚未找到座標"
                    : "這篇文案沒有可辨識的地址"}
                </h3>
                <p>
                  {detectedAddress
                    ? `已擷取「${detectedAddress}」。你可以修正文案中的地址後，再按一次「重新分析文案」。`
                    : "如果作者把地址寫在貼文介紹裡，MATA 會優先讀取「地址：」後面的文字；也可以在上方文案欄補上地址再分析。"}
                </p>
              </div>
            </article>
          )}

          <p className="prototype-note">
            僅讀取公開網頁可提供的預覽資料，不使用 Instagram 或 Facebook
            內嵌。免費公開服務有每日額度，正式產品應改接自有後端。
          </p>
        </section>
      )}

      <footer>
        <span>MATA — Social saves, mapped.</span>
        <span>Map data © OpenStreetMap contributors</span>
      </footer>
    </main>
  );
}
