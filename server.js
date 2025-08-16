// server.js
const express = require("express");
const path = require("path");

const app = express();
const PUBLIC_DIR = path.join(__dirname, "public");

// 便利なログ
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// .vrm / .fbx / .glb を正しい MIME で返す
app.use((req, res, next) => {
  if (req.url.endsWith(".vrm") || req.url.endsWith(".glb")) {
    res.setHeader("Content-Type", "model/gltf-binary");
  } else if (req.url.endsWith(".fbx")) {
    res.setHeader("Content-Type", "application/octet-stream");
  }
  // 軽いキャッシュ（アセット向け）
  if (/\.(vrm|fbx|glb|png|jpg|jpeg|webp|gif|mp3|mp4|wasm|js|css)$/i.test(req.url)) {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  }
  next();
});

// /public を静的配信
app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

// ヘルスチェック
app.get("/healthz", (_req, res) => res.status(200).send("ok"));

// ルート（トップ）を index.html に
app.get("*", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
