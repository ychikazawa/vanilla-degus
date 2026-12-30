# デザインワークフロー（Space → リポジトリ）

このサイトのデザインは、Muse の Space プレビューで先に作って承認し、
承認済みデザインをこのリポジトリ（Astro）へ忠実に移植する流れで進めます。
Space がデザインの正本、リポジトリが公開サイトの正本です。

## 流れ

1. **Space で試作・調整**
   Muse の Space「Vanilla Degus」でデザインとコピーを詰める。
   スマホ（390px）と PC（1440px）の両方で確認し、承認を得る。
2. **Astro へ忠実に移植**
   承認済みデザインの CSS 値（色・余白・角丸・タイポグラフィ）・セクション構成・
   コピー（9言語）を、そのまま `src/styles/global.css` と各コンポーネントへ移す。
   既存デザインの都合で近似しない。フォントは外部 CDN を使わず
   `@fontsource` で同梱する（Baloo 2 ExtraBold / Zen Maru Gothic / Zen Kaku Gothic New）。
3. **検証**
   `npm run check`（0 エラー）と `npm run build` を通し、
   390px / 1440px でホーム・リリース一覧・リリース詳細をスクリーンショットして
   Space と見比べる。横あふれ・画像の伸び・GIF 自動再生と停止を確認する。
4. **PR プレビューで確認**
   main 向け PR を作ると Azure Static Web Apps のプレビューが自動生成される。
   プレビュー URL で実機確認してからマージする。

## 約束ごと

- 公開サイトに GitHub へのリンクを置かない。外部フォント・CDN を使わない。
- `.jar`・動画・解析ツールをこのリポジトリから配信しない。
- 未確認のバージョン・対応環境・機能を実際の情報として掲載しない。
- リリース追加時は `src/content/releases/{en,ja}/` に記事を足し、その他7言語は `src/i18n/releases-i18n.json` に訳文を足し、
  `src/data/downloads.json` にダウンロード先（CurseForge / Modrinth のファイル ID）を追記する。
