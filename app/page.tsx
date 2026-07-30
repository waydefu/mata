"use client";

import { FormEvent, useMemo, useState } from "react";

type AnalyzeState = "idle" | "loading" | "success" | "error";

const DEMO_POST = {
  image:
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=85",
  account: "@taipei.coffee.day",
  caption:
    "藏在華山旁的咖啡店，老宅裡有舒服的自然光。今天點了手沖咖啡和布丁，適合一個人安靜待一下午。☕️\n\n#台北咖啡 #華山 #中正區",
  place: "Simple Kaffa 興波咖啡旗艦店",
  address: "台北市中正區忠孝東路二段 27 號",
  lat: 25.04391,
  lng: 121.52851,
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

export default function Home() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<AnalyzeState>("idle");

  const platform = useMemo(() => getPlatform(url), [url]);
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    DEMO_POST.lng - 0.007
  }%2C${DEMO_POST.lat - 0.004}%2C${DEMO_POST.lng + 0.007}%2C${
    DEMO_POST.lat + 0.004
  }&layer=mapnik&marker=${DEMO_POST.lat}%2C${DEMO_POST.lng}`;
  const openMapUrl = `https://www.openstreetmap.org/?mlat=${DEMO_POST.lat}&mlon=${DEMO_POST.lng}#map=17/${DEMO_POST.lat}/${DEMO_POST.lng}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isSupportedUrl(url.trim())) {
      setState("error");
      return;
    }

    setState("loading");
    window.setTimeout(() => setState("success"), 1100);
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
          UI Prototype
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
            我們會整理圖片、文案，並找出照片裡的地點。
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
                if (state === "error") setState("idle");
              }}
              placeholder="貼上 Instagram 或 Facebook 網址"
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
              請貼上有效的 Instagram 或 Facebook 貼文網址。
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

      {state === "success" && (
        <section className="results" aria-live="polite">
          <div className="result-heading">
            <div>
              <span className="section-index">01 — 貼文內容</span>
              <h2>已找到這篇收藏</h2>
            </div>
            <span className="demo-label">展示模式・範例資料</span>
          </div>

          <article className="post-card">
            <div className="post-image-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DEMO_POST.image}
                alt="陽光灑進木質調咖啡店的室內空間"
              />
              <span className="platform-tag">
                <span aria-hidden="true">◎</span>
                {platform}
              </span>
            </div>

            <div className="post-content">
              <div className="post-meta">
                <div className="avatar">M</div>
                <div>
                  <strong>{DEMO_POST.account}</strong>
                  <span>原始貼文</span>
                </div>
                <a href={url} target="_blank" rel="noreferrer">
                  查看原文 ↗
                </a>
              </div>

              <div className="caption-block">
                <span className="caption-label">貼文文案</span>
                <p>{DEMO_POST.caption}</p>
              </div>

              <div className="signal-row">
                <span>辨識線索</span>
                <strong># 台北咖啡</strong>
                <strong># 華山</strong>
                <strong># 中正區</strong>
              </div>
            </div>
          </article>

          <div className="result-heading location-heading">
            <div>
              <span className="section-index">02 — 偵測地點</span>
              <h2>照片裡的地方在這裡</h2>
            </div>
            <div className="confidence">
              <span />
              92% 相符
            </div>
          </div>

          <article className="location-card">
            <div className="map-wrap">
              <iframe
                title={`${DEMO_POST.place} 的 OpenStreetMap 地圖`}
                src={mapUrl}
                loading="lazy"
              />
              <div className="map-provider">© OpenStreetMap</div>
            </div>

            <div className="place-info">
              <span className="place-kicker">DETECTED PLACE</span>
              <h3>{DEMO_POST.place}</h3>
              <p>{DEMO_POST.address}</p>

              <dl>
                <div>
                  <dt>辨識來源</dt>
                  <dd>貼文位置、圖片特徵、視覺地標比對</dd>
                </div>
                <div>
                  <dt>座標</dt>
                  <dd>
                    {DEMO_POST.lat}, {DEMO_POST.lng}
                  </dd>
                </div>
              </dl>

              <a
                className="map-button"
                href={openMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                在 OpenStreetMap 開啟
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>

          <p className="prototype-note">
            目前為介面展示版；正式串接 Meta API 與圖片地點辨識服務後，內容與座標會依輸入網址更新。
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
