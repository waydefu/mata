"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type AnalyzeState = "idle" | "loading" | "success" | "error";

type EmbedResult = {
  html: string;
  platform: "Instagram" | "Facebook";
  providerName: string;
  sourceUrl: string;
  type: string;
  width?: number;
};

function getPlatform(url: string) {
  if (url.includes("instagram.com")) return "Instagram";
  if (url.includes("facebook.com") || url.includes("fb.watch"))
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

function getEmbedEndpoint(value: string) {
  const url = new URL(value);
  const host = url.hostname.replace(/^www\./, "");

  if (host === "instagram.com") {
    if (!/^\/(p|reel|tv)\//.test(url.pathname)) {
      throw new Error("請貼上 Instagram 貼文或 Reel 網址。");
    }
    return "https://graph.facebook.com/v25.0/instagram_oembed";
  }

  if (host === "fb.watch") {
    return "https://graph.facebook.com/v25.0/oembed_video";
  }

  if (host === "facebook.com" || host === "m.facebook.com") {
    if (/^\/(reel|videos|watch)\//.test(url.pathname)) {
      return "https://graph.facebook.com/v25.0/oembed_video";
    }
    return "https://graph.facebook.com/v25.0/oembed_post";
  }

  throw new Error("目前只支援 Instagram 與 Facebook 公開貼文。");
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<AnalyzeState>("idle");
  const [result, setResult] = useState<EmbedResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const platform = useMemo(() => getPlatform(url), [url]);

  useEffect(() => {
    if (!result) return;

    if (result.platform === "Instagram") {
      const processEmbed = () => {
        const instagramWindow = window as typeof window & {
          instgrm?: { Embeds?: { process: () => void } };
        };
        instagramWindow.instgrm?.Embeds?.process();
      };

      const existingScript = document.getElementById("instagram-embed-script");
      if (existingScript) {
        processEmbed();
        return;
      }

      const script = document.createElement("script");
      script.id = "instagram-embed-script";
      script.async = true;
      script.src = "https://www.instagram.com/embed.js";
      script.addEventListener("load", processEmbed, { once: true });
      document.body.appendChild(script);
      return;
    }

    const parseFacebookEmbed = () => {
      const facebookWindow = window as typeof window & {
        FB?: { XFBML?: { parse: () => void } };
      };
      facebookWindow.FB?.XFBML?.parse();
    };

    const existingScript = document.getElementById("facebook-embed-script");
    if (existingScript) {
      parseFacebookEmbed();
      return;
    }

    const script = document.createElement("script");
    script.id = "facebook-embed-script";
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.src =
      "https://connect.facebook.net/zh_TW/sdk.js#xfbml=1&version=v25.0";
    script.addEventListener("load", parseFacebookEmbed, { once: true });
    document.body.appendChild(script);
  }, [result]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedUrl = url.trim();
    if (!isSupportedUrl(normalizedUrl)) {
      setErrorMessage("請貼上有效的 Instagram 或 Facebook 貼文網址。");
      setState("error");
      return;
    }

    setState("loading");
    setResult(null);
    setErrorMessage("");

    try {
      const endpoint = getEmbedEndpoint(normalizedUrl);
      const requestUrl = new URL(endpoint);
      requestUrl.searchParams.set("url", normalizedUrl);
      requestUrl.searchParams.set("omitscript", "true");

      const response = await fetch(requestUrl);
      const data = (await response.json()) as {
        error?: { message?: string };
        html?: string;
        provider_name?: string;
        type?: string;
        width?: number;
      };

      if (!response.ok || !data.html) {
        throw new Error(
          data.error?.message ??
            "無法讀取這篇貼文，可能不是公開內容或作者已關閉嵌入。",
        );
      }

      setResult({
        html: data.html,
        platform: platform || "Instagram",
        providerName: data.provider_name ?? platform,
        sourceUrl: normalizedUrl,
        type: data.type ?? "rich",
        width: data.width,
      });
      setState("success");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "讀取貼文時發生錯誤，請稍後再試。",
      );
      setState("error");
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Mata 首頁">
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
            貼上 Facebook 或 Instagram 貼文網址，
            <br className="desktop-break" />
            我們會載入公開內容，並準備圖片地點辨識。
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
              placeholder="貼上 FB 或 IG 貼文網址"
              autoComplete="url"
              inputMode="url"
            />
            <button type="submit" disabled={state === "loading"}>
              {state === "loading" ? "分析中" : "開始分析"}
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
              <p>複製你在社群上收藏的貼文連結。</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h2>整理內容</h2>
              <p>將貼文圖片、文案與地點線索整理出來。</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h2>找到位置</h2>
              <p>在免費地圖上顯示偵測到的地點。</p>
            </div>
          </article>
        </section>
      )}

      {state === "loading" && (
        <section className="loading-card" aria-live="polite">
          <div className="loader" />
          <div>
            <strong>正在整理這篇貼文</strong>
            <span>讀取貼文資料、比對圖片裡的地點線索⋯</span>
          </div>
        </section>
      )}

      {state === "success" && result && (
        <section className="results" aria-live="polite">
          <div className="result-heading">
            <div>
              <span className="section-index">01 — 公開貼文</span>
              <h2>已讀取公開內容</h2>
            </div>
            <span className="demo-label">META OEMBED・即時資料</span>
          </div>

          <article className="public-post-card">
            <div className="embed-column">
              <div
                className="meta-embed"
                // Meta oEmbed only returns markup from allow-listed Meta endpoints.
                dangerouslySetInnerHTML={{ __html: result.html }}
              />
            </div>

            <div className="embed-info">
              <span className="place-kicker">PUBLIC CONTENT</span>
              <h3>{result.platform} 公開貼文</h3>
              <p>
                內容由 Meta 官方 oEmbed 即時載入，圖片、影片與文案會依原始貼文顯示。
              </p>

              <dl>
                <div>
                  <dt>內容來源</dt>
                  <dd>{result.providerName}</dd>
                </div>
                <div>
                  <dt>內容類型</dt>
                  <dd>{result.type === "video" ? "影片／Reel" : "公開貼文"}</dd>
                </div>
                <div>
                  <dt>讀取方式</dt>
                  <dd>Meta oEmbed v25.0</dd>
                </div>
              </dl>

              <a
                className="map-button"
                href={result.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                查看原始貼文
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>

          <div className="result-heading location-heading">
            <div>
              <span className="section-index">02 — 地點狀態</span>
              <h2>等待圖片地點辨識</h2>
            </div>
            <div className="pending-label">尚未取得座標</div>
          </div>

          <article className="location-pending">
            <div className="pending-map" aria-hidden="true">
              <span className="pending-pin">
                <i />
              </span>
              <span className="map-line map-line-one" />
              <span className="map-line map-line-two" />
              <span className="map-line map-line-three" />
            </div>

            <div className="pending-copy">
              <span className="place-kicker">LOCATION PENDING</span>
              <h3>Meta 沒有提供這篇貼文的結構化位置</h3>
              <p>
                公開 oEmbed 可以顯示貼文，但不會可靠回傳 GPS 或地點。下一階段接上圖片地點辨識後，才會把結果標示在 OpenStreetMap。
              </p>
            </div>
          </article>

          <p className="prototype-note">
            僅支援公開且允許嵌入的貼文；私人帳號、已刪除內容或關閉嵌入的貼文無法讀取。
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
